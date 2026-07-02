const Applicant = require('../models/applicant');
const InterviewRound = require('../models/interviewRound');

// Create Applicant
exports.createApplicant = async (req, res) => {
    try {
        const applicant = await Applicant.create(req.body);

        res.status(201).json(applicant);

    } catch (error) {

        res.status(500).json({
            message: 'Error creating applicant',
            error: error.message
        });

    }
};

// Get All Applicants
exports.getApplicants = async (req, res) => {
    try {

        const applicants = await Applicant.find();

        res.status(200).json(applicants);

    } catch (error) {

        res.status(500).json({
            message: 'Error fetching applicants',
            error: error.message
        });

    }
};

// Get Applicant By ID
exports.getApplicantById = async (req, res) => {
    try {

        const applicant = await Applicant.findById(req.params.id);

        if (!applicant) {
            return res.status(404).json({
                message: 'Applicant not found'
            });
        }

        res.status(200).json(applicant);

    } catch (error) {

        res.status(500).json({
            message: 'Error fetching applicant',
            error: error.message
        });

    }
};

// Update Applicant
exports.updateApplicant = async (req, res) => {
    try {

        const applicant = await Applicant.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!applicant) {
            return res.status(404).json({
                message: 'Applicant not found'
            });
        }

        res.status(200).json(applicant);

    } catch (error) {

        res.status(500).json({
            message: 'Error updating applicant',
            error: error.message
        });

    }
};

// Delete Applicant
exports.deleteApplicant = async (req, res) => {
    try {

        const applicant = await Applicant.findByIdAndDelete(req.params.id);

        if (!applicant) {
            return res.status(404).json({
                message: 'Applicant not found'
            });
        }

        res.status(200).json({
            message: 'Applicant deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: 'Error deleting applicant',
            error: error.message
        });
    }
};

// Get Applicant Progress
exports.getApplicantProgress = async(req,res)=>{
try{
const applicantId=req.params.id;
const rounds=await InterviewRound.find({applicant:applicantId}).sort({roundNumber:1}).populate('interviewer');
const applicant=await Applicant.findById(applicantId);
if(!applicant){
return res.status(404).json({message:"Applicant not found"});
}
let currentRound=0;
if(rounds.length>0){
currentRound=Math.max(...rounds.map(r=>r.roundNumber)
);
}

const latestRound = rounds.length > 0 ? rounds[rounds.length - 1] : null;
const latestCompletedRound = [...rounds].reverse().find((round) => {
    const normalizedStatus = String(round.status || '').toLowerCase();
    return normalizedStatus === 'passed' || normalizedStatus === 'completed';
});

const progressSummary = latestCompletedRound
    ? `Round ${latestCompletedRound.roundNumber} completed on ${new Date(latestCompletedRound.updatedAt || latestCompletedRound.createdAt).toLocaleString()}`
    : latestRound
        ? `Round ${latestRound.roundNumber}${String(latestRound.status || '').toLowerCase() === 'scheduled' ? ' scheduled' : ''}`
        : 'Not in interview';

res.status(200).json({
    applicant,
    currentRound,
    totalRounds: rounds.length,
    rounds,
    latestRound,
    latestCompletedRound,
    progressSummary,
});
}catch(error){
res.status(500).json({message:error.message});
}
};
