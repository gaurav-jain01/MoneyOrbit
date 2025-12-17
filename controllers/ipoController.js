import mongoose from 'mongoose';
import Ipo from '../models/ipoModel.js';
import { sendResponse } from '../utils/response.js';
import { errorHandler } from '../middlewares/errorHandler.js';

function getStatus(issueOpenDate, issueCloseDate, listingDate) {
    const currentDate = new Date();

    if (currentDate < issueOpenDate) return "UPCOMING";
    if (currentDate >= issueOpenDate && currentDate <= issueCloseDate) return "OPEN";
    if (currentDate > issueCloseDate && (!listingDate || currentDate < listingDate)) return "CLOSED";
    if (listingDate && currentDate >= listingDate) return "LISTED";
}

export const createIpo = async (req, res, next) => {
    try {
        const { companyName, securityType, issuePrice, issueOpenDate, issueCloseDate, listingDate, priceRange, isActive } = req.body;

        if (!companyName || !securityType || !issuePrice || !issueOpenDate || !issueCloseDate || !listingDate) {
            const error = new Error("All required fields must be provided");
            error.status = 400;
            return next(error);
        }
        
        if (new Date(issueOpenDate) >= new Date(issueCloseDate)) {
            const error = new Error("Issue close date must be after issue open date");
            error.status = 400;
            return next(error);
        }

        if (new Date(issueCloseDate) >= new Date(listingDate)) {
            const error = new Error("Listing date must be after issue close date");
            error.status = 400;
            return next(error);
        }
    
        
        const ipo = new Ipo({
            companyName,
            securityType,
            issuePrice,
            issueOpenDate,
            issueCloseDate,
            listingDate,
            priceRange,
            isActive,
            status: "UPCOMING"
        });

        await ipo.save();
        return sendResponse(res, 201, true, "IPO created successfully", ipo);
    }
    catch (error) {
        return sendResponse(
          res,
          error.status || 500,
          false,
          error.message || "Error creating IPO"
        );
}

}


export const getIpo = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 👉 SINGLE IPO DETAIL
    if (id) {
      const ipo = await Ipo.findById(id);

      if (!ipo) {
        return sendResponse(res, 404, false, "IPO not found");
      }

      const updatedIPO = {
        ...ipo.toObject(),
        status: getStatus(
          ipo.issueOpenDate,
          ipo.issueCloseDate,
          ipo.listingDate
        ),
      };

      return sendResponse(
        res,
        200,
        true,
        "IPO fetched successfully",
        updatedIPO
      );
    }

    // 👉 ALL IPOs
    const ipos = await Ipo.find().sort({ issueOpenDate: 1 });

    if (!ipos.length) {
      return sendResponse(res, 404, false, "No IPO records found");
    }

    const updatedIPOs = ipos.map((ipo) => ({
      ...ipo.toObject(),
      status: getStatus(
        ipo.issueOpenDate,
        ipo.issueCloseDate,
        ipo.listingDate
      ),
    }));

    return sendResponse(
      res,
      200,
      true,
      "IPOs fetched successfully",
      updatedIPOs
    );
  } catch (error) {
    return sendResponse(res, 500, false, "Error fetching IPO", error.message);
  }
};


export const updateIpoStatus = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
  
      const ipo = await Ipo.findById(id);
      if (!ipo) {
        const error = new Error("IPO not found");
        error.status = 404;
        return next(error);
      }
  
      const now = new Date();
  
      // Validation based on current date and IPO dates
      switch (status) {
        case "UPCOMING":
          if (now >= ipo.issueOpenDate) {
            const error = new Error("IPO has already started or closed, cannot set to UPCOMING");
            error.status = 400;
            return next(error);
          }
          break;
  
        case "OPEN":
          if (now < ipo.issueOpenDate) {
            const error = new Error("IPO is not open yet");
            error.status = 400;
            return next(error);
          }
          if (now > ipo.issueCloseDate) {
            const error = new Error("IPO already closed, cannot reopen");
            error.status = 400;
            return next(error);
          }
          break;
  
        case "CLOSED":
          if (now < ipo.issueOpenDate) {
            const error = new Error("IPO is not open yet");
            error.status = 400;
            return next(error);
          }
          if (now < ipo.issueCloseDate) {
            const error = new Error("IPO cannot be closed before its close date");
            error.status = 400;
            return next(error);
          }
          break;
  
        case "ALLOTED":
          if (now < ipo.issueCloseDate) {
            const error = new Error("IPO is not closed yet, cannot allot");
            error.status = 400;
            return next(error);
          }
          if (now < ipo.listingDate) {
            const error = new Error("IPO is not listed yet, cannot mark as allotted");
            error.status = 400;
            return next(error);
          }
          break;
  
        case "LISTED":
          if (now < ipo.listingDate) {
            const error = new Error("IPO cannot be listed before the listing date");
            error.status = 400;
            return next(error);
          }
          break;
  
        case "CANCELLED":
          if (now >= ipo.issueCloseDate) {
            const error = new Error("IPO already closed, cannot cancel");
            error.status = 400;
            return next(error);
          }
          break;
  
        default:
          const error = new Error("Invalid status value");
          error.status = 400;
          return next(error);
      }
  
      // Update status
      ipo.status = status;
      await ipo.save();
  
      return sendResponse(res, 200, true, "IPO status updated successfully", ipo);
    } catch (error) {
      return sendResponse(res, 500, false, "Server error", error.message);
    }
  };
  

export const deleteIpo = async (req, res, next)=>{
    try{
        const {id} = req.params;
        const ipo = await Ipo.findById(id);
        if(!ipo) {
            const error = new Error("IPO not found");
            error.status = 404;
            return next(error);
        }

        if (ipo.status !== "UPCOMING" && ipo.status !== "CANCELLED") {
            const error = new Error(`Cannot delete IPO with status ${ipo.status}. Only UPCOMING or CANCELLED IPOs can be deleted.`);
            error.status = 400;
            return next(error);
        }
        await ipo.deleteOne();
        return sendResponse(res, 200, true, "IPO deleted successfully", ipo);
    } catch (error) {
        return next(error);
    }
}

export const updateIpo = async (req, res, next)=>{
    try{
    const {id} = req.params;
    const {companyName, securityType, issuePrice, issueOpenDate, issueCloseDate, listingDate, priceRange, isActive} = req.body;
    const ipo = await Ipo.findByIdAndUpdate(id, {companyName, securityType, issuePrice, issueOpenDate, issueCloseDate, listingDate, priceRange, isActive}, {new: true});
    if(!ipo) {
        const error = new Error("IPO not found");
        error.status = 404;
        return next(error);
    }
    return sendResponse(res, 200, true, "IPO updated successfully", ipo);
    }
    catch (error) {
        return sendResponse(res, 500, false, "Error updating IPO", error.message);
    }   
}