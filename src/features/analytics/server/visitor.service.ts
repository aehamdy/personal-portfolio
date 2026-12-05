import "server-only";

import { connectToDatabase } from "@/lib/db/connection";
import { ANALYTICS_CONFIG } from "../constants/analytics.constants";
import VisitorModel from "../models/visitor.model";
import {
  generateAnalyticsToken,
  hashAnalyticsToken,
  type TrafficAttributionData,
} from "../utils/analytics.utils";
import type { AnalyticsConsentStatus, Visitor } from "../types/analytics.types";
import { Types } from "mongoose";

interface CreateVisitorInput {
  visitorToken?: string;
  attribution: TrafficAttributionData;
}

interface UpdateVisitorConsentInput {
  visitorId: Types.ObjectId;
  status: AnalyticsConsentStatus;
}

type VisitorDocument = Visitor & {
  _id: Types.ObjectId;
};

const VISITOR_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export async function getOrCreateVisitor({
  visitorToken,
  attribution,
}: CreateVisitorInput) {
  await connectToDatabase();

  const token =
    visitorToken && VISITOR_TOKEN_PATTERN.test(visitorToken)
      ? visitorToken
      : generateAnalyticsToken();

  const visitorKeyHash = hashAnalyticsToken(token);
  const now = new Date();

  const visitor = await VisitorModel.findOneAndUpdate(
    { visitorKeyHash },
    {
      $setOnInsert: {
        visitorKeyHash,
        firstSeenAt: now,
        totalSessions: 0,
        firstTouch: attribution,
      },
      $set: {
        lastSeenAt: now,
        consent: {
          status: "granted",
          policyVersion: ANALYTICS_CONFIG.CONSENT_POLICY_VERSION,
          updatedAt: now,
        },
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  )
    .lean<VisitorDocument>()
    .exec();

  return {
    visitor,
    visitorToken: token,
  };
}

export async function updateVisitorConsent({
  visitorId,
  status,
}: UpdateVisitorConsentInput) {
  await connectToDatabase();

  return VisitorModel.findByIdAndUpdate(
    visitorId,
    {
      $set: {
        consent: {
          status,
          policyVersion: ANALYTICS_CONFIG.CONSENT_POLICY_VERSION,
          updatedAt: new Date(),
        },
      },
    },
    { new: true },
  )
    .lean<Visitor>()
    .exec();
}

export async function getVisitorByToken(
  visitorToken: string,
  includeRevoked = false,
) {
  if (!VISITOR_TOKEN_PATTERN.test(visitorToken)) {
    return null;
  }

  await connectToDatabase();

  const visitorKeyHash = hashAnalyticsToken(visitorToken);

  const filter = includeRevoked
    ? { visitorKeyHash }
    : {
        visitorKeyHash,
        "consent.status": "granted" as const,
      };

  return VisitorModel.findOne(filter).lean<VisitorDocument>().exec();
}

export async function updateVisitorLastSeen(visitorId: Types.ObjectId) {
  await connectToDatabase();

  return VisitorModel.updateOne(
    {
      _id: visitorId,
      "consent.status": "granted",
    },
    {
      $set: {
        lastSeenAt: new Date(),
      },
    },
  ).exec();
}
