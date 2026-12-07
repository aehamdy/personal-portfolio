import "server-only";

import { Types } from "mongoose";

import { connectToDatabase } from "@/lib/db/connection";

import { ANALYTICS_CONFIG } from "../constants/analytics.constants";
import AnalyticsSessionModel from "../models/analytics-session.model";
import VisitorModel from "../models/visitor.model";

import {
  generateAnalyticsToken,
  hashAnalyticsToken,
  type TrafficAttributionData,
} from "../utils/analytics.utils";

import type {
  ActiveAnalyticsLevel,
  AnalyticsDevice,
  AnalyticsLocation,
  AnalyticsSession,
} from "../types/analytics.types";

interface GetOrCreateSessionInput {
  sessionToken?: string;
  visitorId: Types.ObjectId | null;
  analyticsLevel: ActiveAnalyticsLevel;
  landingPage: string;
  attribution: TrafficAttributionData;
  device: AnalyticsDevice;
  location: AnalyticsLocation;
}

type AnalyticsSessionDocument = AnalyticsSession & {
  _id: Types.ObjectId;
};

interface GetOrCreateSessionResult {
  session: AnalyticsSessionDocument;
  sessionToken: string;
  isNew: boolean;
}

const SESSION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

async function enrichSessionLocation(
  sessionId: AnalyticsSessionDocument["_id"],
  currentLocation: AnalyticsLocation,
  incomingLocation: AnalyticsLocation,
): Promise<void> {
  const fields = ["countryCode", "region", "city"] as const;

  await Promise.all(
    fields.map(async (field) => {
      const currentValue = currentLocation[field];
      const incomingValue = incomingLocation[field];

      if (currentValue || !incomingValue) {
        return;
      }

      await AnalyticsSessionModel.updateOne(
        {
          _id: sessionId,
          [`location.${field}`]: null,
        },
        {
          $set: {
            [`location.${field}`]: incomingValue,
          },
        },
      ).exec();
    }),
  );
}

export async function getOrCreateAnalyticsSession({
  sessionToken,
  visitorId,
  analyticsLevel,
  landingPage,
  attribution,
  device,
  location,
}: GetOrCreateSessionInput): Promise<GetOrCreateSessionResult> {
  await connectToDatabase();

  const now = new Date();

  const validSessionToken =
    sessionToken && SESSION_TOKEN_PATTERN.test(sessionToken)
      ? sessionToken
      : null;

  if (validSessionToken) {
    const sessionKeyHash = hashAnalyticsToken(validSessionToken);

    const existingSession = await AnalyticsSessionModel.findOne({
      sessionKeyHash,
      visitorId,
      analyticsLevel,
    })
      .lean<AnalyticsSessionDocument>()
      .exec();

    if (existingSession) {
      const isExpired =
        now.getTime() - existingSession.lastActivityAt.getTime() >
        ANALYTICS_CONFIG.SESSION_TIMEOUT_MS;

      if (!isExpired && !existingSession.endedAt) {
        await enrichSessionLocation(
          existingSession._id,
          existingSession.location,
          location,
        );
        return {
          session: existingSession,
          sessionToken: validSessionToken,
          isNew: false,
        };
      }

      // Close an expired session at its last recorded activity.
      await AnalyticsSessionModel.updateOne(
        {
          _id: existingSession._id,
          visitorId,
          analyticsLevel,
          endedAt: null,
        },
        {
          $set: {
            endedAt: existingSession.lastActivityAt,
          },
        },
      );
    }
  }

  const newSessionToken = generateAnalyticsToken();

  const newSession = await AnalyticsSessionModel.create({
    sessionKeyHash: hashAnalyticsToken(newSessionToken),
    visitorId,
    analyticsLevel,
    startedAt: now,
    lastActivityAt: now,
    endedAt: null,
    landingPage,
    exitPage: null,
    source: attribution.source,
    medium: attribution.medium,
    campaign: attribution.campaign,
    referrerDomain: attribution.referrerDomain,
    device,
    location,
    pageViews: 0,
  });

  // Basic sessions have no persistent visitor record.
  if (visitorId) {
    await VisitorModel.updateOne(
      { _id: visitorId },
      {
        $inc: {
          totalSessions: 1,
        },
      },
    );
  }

  return {
    session: newSession.toObject() as AnalyticsSessionDocument,
    sessionToken: newSessionToken,
    isNew: true,
  };
}

export async function updateAnalyticsSessionActivity(
  sessionId: Types.ObjectId,
  page: string,
  pageViewCount = 0,
) {
  await connectToDatabase();

  const update: {
    $set: {
      lastActivityAt: Date;
      exitPage: string;
    };
    $inc?: {
      pageViews: number;
    };
  } = {
    $set: {
      lastActivityAt: new Date(),
      exitPage: page,
    },
  };

  if (pageViewCount > 0) {
    update.$inc = {
      pageViews: pageViewCount,
    };
  }

  return AnalyticsSessionModel.findOneAndUpdate(
    {
      _id: sessionId,
      endedAt: null,
      lastActivityAt: {
        $gt: new Date(Date.now() - ANALYTICS_CONFIG.SESSION_TIMEOUT_MS),
      },
    },
    update,
    {
      new: true,
    },
  )
    .lean<AnalyticsSessionDocument>()
    .exec();
}
