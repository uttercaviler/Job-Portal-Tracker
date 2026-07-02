const Interviewer = require('../models/interviewer');

// Create a new interviewer
exports.createInterviewer = async (req, res) => {
    try {

        const newInterviewer = await Interviewer.create(req.body);

        res.status(201).json(newInterviewer);

    } catch (error) {

        res.status(500).json({
            message: 'Error creating interviewer',
            error: error.message
        });

    }
};

// Get all interviewers
exports.getInterviewers = async (req, res) => {
    try {

        const interviewers = await Interviewer.find();

        res.status(200).json(interviewers);

    } catch (error) {

        res.status(500).json({
            message: 'Error fetching interviewers',
            error: error.message
        });

    }
};

// Update an interviewer by ID
exports.updateInterviewer = async (req, res) => {

    try {

        const interviewer = await Interviewer.findByIdAndUpdate(

            req.params.id,
            req.body,

            {
                new: true,
                runValidators: true
            }

        );

        if (!interviewer) {

            return res.status(404).json({
                message: 'Interviewer not found'
            });

        }

        res.status(200).json(interviewer);

    } catch (error) {

        res.status(500).json({
            message: 'Error updating interviewer',
            error: error.message
        });

    }

};

// Delete an interviewer by ID
exports.deleteInterviewer = async (req, res) => {

    try {

        const interviewer = await Interviewer.findByIdAndDelete(
            req.params.id
        );

        if (!interviewer) {

            return res.status(404).json({
                message: 'Interviewer not found'
            });

        }

        res.status(200).json({
            message: 'Interviewer deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: 'Error deleting interviewer',
            error: error.message
        });

    }

};

// Get an interviewer by ID
exports.getInterviewerById = async (req, res) => {

    try {

        const interviewer = await Interviewer.findById(req.params.id);

        if (!interviewer) {
            return res.status(404).json({
                message: "Interviewer not found"
            });
        }

        res.status(200).json(interviewer);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching interviewer",
            error: error.message
        });

    }

};

