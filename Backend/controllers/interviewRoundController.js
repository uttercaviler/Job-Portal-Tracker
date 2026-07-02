const InterviewRound = require('../models/interviewRound');
const Applicant = require('../models/applicant');
const Interviewer = require('../models/interviewer');

const setScheduledParticipantStatuses = async (round) => {
	await Promise.all([
		Applicant.findByIdAndUpdate(round.applicant, { status: 'inprogress' }),
		Interviewer.findByIdAndUpdate(round.interviewer, { status: 'assigned' }),
	]);
};

const syncScheduledRounds = async (rounds) => {
	const scheduledRounds = rounds.filter((round) => round.status === 'Scheduled');

	await Promise.all(scheduledRounds.map((round) => setScheduledParticipantStatuses(round)));
};

// Create a new interview round
exports.createInterviewRound = async (req, res) => {
	try {
		const conflict = await InterviewRound.findOne({
			interviewer: req.body.interviewer,
			scheduledAt: req.body.scheduledAt,
		});

		if (conflict) {
			return res.status(400).json({
				message: 'Interviewer already scheduled for another round at this time',
			});
		}

		const round = await InterviewRound.create(req.body);

		if (round.status === 'Scheduled') {
			await setScheduledParticipantStatuses(round);
		}

		res.status(201).json(round);
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};

// Get all interview rounds
exports.getInterviewRounds = async (req, res) => {
	try {
		const rounds = await InterviewRound.find().populate('applicant').populate('interviewer');

		await syncScheduledRounds(rounds);

		const refreshedRounds = await InterviewRound.find().populate('applicant').populate('interviewer');

		res.status(200).json(refreshedRounds);
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};

// update an interview round by ID
exports.updateInterviewRound = async (req, res) => {
	try {
		const round = await InterviewRound.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
			runValidators: true,
		});

		if (!round) {
			return res.status(404).json({
				message: 'Interview round not found',
			});
		}

		if (round.status === 'Scheduled') {
			await setScheduledParticipantStatuses(round);
		}

		res.status(200).json(round);
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};

//delete an interview round by ID
exports.deleteInterviewRound = async (req, res) => {
	try {
		const round = await InterviewRound.findByIdAndDelete(req.params.id);

		if (!round) {
			return res.status(404).json({
				message: 'Interview round not found',
			});
		}

		res.status(200).json({
			message: 'Interview round deleted',
		});
	} catch (error) {
		res.status(500).json({
			message: error.message,
		});
	}
};

