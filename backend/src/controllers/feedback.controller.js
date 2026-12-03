import Feedback from "../models/Feedback.js";

export const createFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.create({
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      userRole: req.user.role,
      category: req.body.category,
      message: req.body.message,
      page: req.body.page || "",
    });

    return res.status(201).json({
      success: true,
      data: {
        feedback: {
          id: String(feedback._id),
          category: feedback.category,
          createdAt: feedback.createdAt,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getAllFeedback = async (_req, res, next) => {
  try {
    const feedback = await Feedback.find({})
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: {
        feedback,
        count: feedback.length,
      },
    });
  } catch (error) {
    return next(error);
  }
};
