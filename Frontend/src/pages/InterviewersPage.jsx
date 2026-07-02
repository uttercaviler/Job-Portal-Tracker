import DashboardLayout from '../components/DashboardLayout'
import InterviewerTable from '../components/InterviewerTable'
import { useDashboardData } from '../hooks/useDashboardData'

function InterviewersPage() {
	const { applicants, interviewers, rounds, error, lastSynced } = useDashboardData()

	return (
		<DashboardLayout
			applicantsCount={applicants.length}
			interviewersCount={interviewers.length}
			roundsCount={rounds.length}
			lastSynced={lastSynced}
			error={error}
		>
			<InterviewerTable interviewers={interviewers} />
		</DashboardLayout>
	)
}

export default InterviewersPage