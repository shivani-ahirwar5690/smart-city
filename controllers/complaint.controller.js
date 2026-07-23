import { ComplaintModel } from "../models/complaint.model.js";
import { UserModel } from "../models/user.model.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import transporter from "../config/mail.js";




export const createComplaint = async (req, res) => {
  try {

     const { title, category, description, location, priority } = req.body;

    // Validate required fields
    if (
      !title ||
      !category ||
      !description ||
      !location ||
      !priority
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required!"
      });
    }
    
    let imageUrl = null;

    if (req.file) {

      const streamUpload = () => {
        return new Promise((resolve, reject) => {

          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "smart-city-complaints",
            },
            (error, result) => {

              if (result) {
                resolve(result);
              } else {
                reject(error);
              }
            }
          );

          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });
      };

      const result = await streamUpload();

      imageUrl = result.secure_url;
    }

    const complaint = await ComplaintModel.create({
      ...req.body,
      createdBy: req.user.id,
      image: imageUrl,
    });

    const user = await UserModel.findById(req.user.id);
      try {

      await transporter.sendMail({
        from: process.env.EMAIL_USER,

        to: user.email,

        subject: "Complaint Submitted Successfully",

        html: `
          <h2>Complaint Registered ✅</h2>

          <p>Your complaint has been submitted successfully.</p>

          <p><b>Title:</b> ${complaint.title}</p>

          <p><b>Category:</b> ${complaint.category}</p>

          <p><b>Status:</b> ${complaint.status}</p>

          <p>Thank you for using Smart City Portal.</p>
        `,
      });

      console.log("Complaint Email Sent");

    } catch (mailError) {

      console.log("Mail Error:", mailError.message);
    }


    res.status(201).json({
      success: true,
      complaint,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const data = await ComplaintModel.find({
      createdBy: req.user.id
    })
    .populate("assignedTo", "name")
    .sort({ createdAt: -1 });

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getAllComplaints = async (req, res) => {
  try {
    const data = await ComplaintModel.find()
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email workerDetails.department")
      .sort({ createdAt: -1 });

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const assignWorker = async (req, res) => {
  try {
    const { workerId } = req.body;
    const { id } = req.params;

    const complaint = await ComplaintModel.findById(id);

    if (complaint.assignedTo) {
      return res.status(400).json({
        message: "Worker already assigned"
      });
    }

    complaint.assignedTo = workerId;
    complaint.status = "active";

    await complaint.save();

    res.json(complaint);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getWorkersController = async (req, res) => {
  try {
    const workers = await UserModel.find({ role: "worker" })
      .select("name _id workerDetails.department");

    res.json(workers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getAssignedComplaints = async (req, res) => {
  try {
    const data = await ComplaintModel.find({
      assignedTo: req.user.id
    })
    .populate("assignedTo", "name workerDetails.department") // 🔥 ADD THIS
    .sort({ createdAt: -1 });

    res.json(data);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



export const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const complaint = await ComplaintModel.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

  
    if (
      req.user.role === "worker" &&
      complaint.assignedTo?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "Not allowed"
      });
    }

    complaint.status = status;

    // if (status === "completed") {
    //   complaint.completedAt = new Date();
    // }

     
    if (status === "completed") {

  complaint.completedAt = new Date();

  const user = await UserModel.findById(
    complaint.createdBy
  );

  await transporter.sendMail({
    from: process.env.EMAIL_USER,

    to: user.email,

    subject: "Complaint Resolved Successfully",

    html: `
      <h2>Complaint Resolved ✅</h2>

      <p>Your complaint has been resolved.</p>

      <p><b>Title:</b> ${complaint.title}</p>

      <p>Thank you for using Smart City Portal.</p>
    `,
  });
}

    await complaint.save();

    res.json(complaint);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteComplaint = async (req, res) => {
  try {
    const deleted = await ComplaintModel.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id
    });

    res.json({ message: "Deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};