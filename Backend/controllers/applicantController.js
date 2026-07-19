const Applicant = require('../models/applicant');
const InterviewRound = require('../models/interviewRound');
const Role = require('../models/role');

const escapeRegExp = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getRoleForApplicant = async (applicantRole) => {
    if (!applicantRole) return null;

    return Role.findOne({
        name: new RegExp(`^${escapeRegExp(applicantRole)}$`, 'i'),
    });
};

const getApplicantStatusFromLatestRound = (round, role) => {
    if (role && role.hasOpening === false) return 'Hold';

    if (!round) return 'New';

    const normalizedStatus = String(round.status || '').toLowerCase();

    if (normalizedStatus === 'passed') return 'To Be Scheduled';
    if (normalizedStatus === 'offered' || normalizedStatus === 'completed') {
        return round.roundNumber >= 3 ? 'Offered' : 'To Be Scheduled';
    }
    if (normalizedStatus === 'hold') return 'Hold';
    if (normalizedStatus === 'rejected') return 'Rejected';
    
   if (normalizedStatus === 'scheduled') {
        const scheduledTime = round.scheduledAt ? new Date(round.scheduledAt) : null;
        const nowMs = Date.now();

        if (scheduledTime && !isNaN(scheduledTime.getTime())) {
            const scheduledMs = scheduledTime.getTime();
            
            if (scheduledMs > nowMs) {
                return 'To Be Scheduled';
            }
        }
        return 'Inprogress';
    }

    return 'New';
};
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
const applicantRole = await getRoleForApplicant(applicant.role);
const syncedApplicantStatus = getApplicantStatusFromLatestRound(latestRound, applicantRole);

if (applicant.status !== syncedApplicantStatus) {
    applicant.status = syncedApplicantStatus;
    await applicant.save();
}

const latestCompletedRound = [...rounds].reverse().find((round) => {
    const normalizedStatus = String(round.status || '').toLowerCase();
    return ['passed', 'offered', 'completed'].includes(normalizedStatus);
});

const getProgressSummary = (round) => {
    if (!round) return 'Not in interview';

    const normalizedStatus = String(round.status || '').toLowerCase();
    const activityDate = new Date(round.updatedAt || round.createdAt).toLocaleString();

    if (normalizedStatus === 'passed') {
        return `Round ${round.roundNumber} completed on ${activityDate}`;
    }

    if ((normalizedStatus === 'offered' || normalizedStatus === 'completed') && round.roundNumber >= 3) {
        return `Round ${round.roundNumber} offered on ${activityDate}`;
    }

    if (normalizedStatus === 'offered' || normalizedStatus === 'completed') {
        return `Round ${round.roundNumber} completed on ${activityDate}`;
    }

    if (normalizedStatus === 'hold') {
        return `Round ${round.roundNumber} on hold`;
    }

    return `Round ${round.roundNumber}${normalizedStatus === 'scheduled' ? ' scheduled' : ''}`;
};

const progressSummary = latestRound ? getProgressSummary(latestRound) : 'Not in interview';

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
