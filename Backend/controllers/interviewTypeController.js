const InterviewType = require('../models/interviewType');

// Create a new interview type
exports.createInterviewType = async (req, res) => {
	try {
		const interviewType = await InterviewType.create(req.body);
		res.status(201).json(interviewType);
	} catch (error) {
		res.status(500).json({
			message: 'Error creating interview type',
			error: error.message,
		});
	}
};

// Get all interview types
exports.getInterviewTypes = async (req, res) => {
	try {
		const interviewTypes = await InterviewType.find();
		res.status(200).json(interviewTypes);
	} catch (error) {
		res.status(500).json({
			message: 'Error fetching interview types',
			error: error.message,
		});
	}
};

// Get a single interview type by ID
exports.getInterviewTypeById = async (req, res) => {
	try {
		const interviewType = await InterviewType.findById(req.params.id);

		if (!interviewType) {
			return res.status(404).json({
				message: 'Interview type not found',
			});
		}

		res.status(200).json(interviewType);
	} catch (error) {
		res.status(500).json({
			message: 'Error fetching interview type',
			error: error.message,
		});
	}
};

// Update an interview type by ID
exports.updateInterviewType = async (req, res) => {
	try {
		const interviewType = await InterviewType.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
			runValidators: true,
		});

		if (!interviewType) {
			return res.status(404).json({
				message: 'Interview type not found',
			});
		}

		res.status(200).json(interviewType);
	} catch (error) {
		res.status(500).json({
			message: 'Error updating interview type',
			error: error.message,
		});
	}
};

// Delete an interview type by ID
exports.deleteInterviewType = async (req, res) => {
	try {
		const interviewType = await InterviewType.findByIdAndDelete(req.params.id);

		if (!interviewType) {
			return res.status(404).json({
				message: 'Interview type not found',
			});
		}

		res.status(200).json({
			message: 'Interview type deleted successfully',
		});
	} catch (error) {
		res.status(500).json({
			message: 'Error deleting interview type',
			error: error.message,
		});
	}
};