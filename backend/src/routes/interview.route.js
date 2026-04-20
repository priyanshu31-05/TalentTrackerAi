const express = require("express");
const { authmiddleware } = require("../middlewares/auth.middleware");
const {generateInterviewReportController , getInterviewReportByIdController, getAllInterviewController} = require("../controllers/interview.controller");
const upload = require("../middlewares/file.middleware");

const interviewRouter = express.Router();

/**
 * @route POST /api/interview/
 * @description Generate a new interview report based on self description, resume PDF, and job description
 * @access Private
 */
interviewRouter.post(
  "/",
  authmiddleware,
  upload.single("resume"),
  generateInterviewReportController
);


/**
 * @oute Get /api/interview/report/:interviewId
 * @description get inteview report by interviewedId
 * @access private
 */

interviewRouter.get("/report/:interviewId", authmiddleware, getInterviewReportByIdController );

interviewRouter.get("/", authmiddleware, getAllInterviewController)
module.exports = interviewRouter;