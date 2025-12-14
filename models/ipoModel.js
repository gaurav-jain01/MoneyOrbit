import mongoose from "mongoose";
import {
  SecurityTypeEnum,
  SecuritySubTypeEnum,
} from "../constants/securityConstants.js";

const ipoSchema = new mongoose.Schema(
  {
    // Basic Info
    // ipoName: { type: String, required: true },
    // slug: { type: String, unique: true, required: true }, // SEO URL: example-ipo

    // Currently I am using simple NSE site data 
    companyName: { type: String, required: true },
    securityType: {
        type: String,
        enum: Object.values(SecurityTypeEnum),
        required: true,
      },
    issuePrice: { type: Number, required: true },
    issueOpenDate: { type: Date, required: true },
    issueCloseDate: { type: Date, required: true },
    listingDate: { type: Date },
    priceRange: {
        type: {
            min: { type: Number, required: true },
            max: { type: Number, required: true },
        },
        required: true,
    },

    
    // Price & Lot Details
    // priceBandMin: { type: Number, required: true },
    // priceBandMax: { type: Number, required: true },
    // faceValue: { type: Number, required: true },
    // lotSize: { type: Number, required: true },

    // Issue Sizes
    // issueSize: { type: Number, required: true }, // Total in Crores
    // freshIssueSize: { type: Number }, // Optional: in Crores
    // offerForSaleSize: { type: Number }, // Optional

    // Subscription
    // subscription: {
    //   qib: { type: Number, required: true },
    //   hni: { type: Number, required: true },
    //   rii: { type: Number, required: true },
    //   total: { type: Number },
    // },

    // Historical Subscription Trend
    // subscriptionHistory: [
    //   {
    //     date: { type: Date },
    //     qib: Number,
    //     hni: Number,
    //     rii: Number,
    //   }
    // ],

    // Listing Market Performance
    // listingOpeningPrice: { type: Number },
    // listingClosingPrice: { type: Number },
    // listingGainPercentage: { type: Number },

    // currentMarketPrice: { type: Number },
    // currentMarketGainPercentage: { type: Number },
    // cmpUpdatedAt: { type: Date, default: Date.now },

    // Market Info
    // exchange: {
    //   type: String,
    //   enum: ["NSE", "BSE", "NSE & BSE"],
    //   required: true,
    // },

    // Security Details
   
    // securitySubType: {
    //   type: String,
    //   enum: Object.values(SecuritySubTypeEnum),
    //   required: true,
    // },

    // Business & Logistics
    // leadManagers: [{ type: String }],
    // registrar: { type: String },

    // Status Lifecycle
    status: {
      type: String,
      enum: [
        "UPCOMING",
        "OPEN",
        "CLOSED",
        "ALLOTED",
        "LISTED",
        "CANCELLED",
      ],
      default: "UPCOMING",
    },

    // Admin Controls
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ===================== Pre-Save Auto Calculations =====================
  

const Ipo = mongoose.model("Ipo", ipoSchema);
export default Ipo;
