import DashboardLayout from '../components/DashboardLayout'
import InterviewRoundTable from '../components/InterviewRoundTable'
import { useDashboardData } from '../hooks/useDashboardData'

function InterviewRoundsPage() {
	const { applicants, interviewers, rounds, error, lastSynced } = useDashboardData()

	return (
		<DashboardLayout
			applicants={applicants}
			applicantsCount={applicants.length}
			interviewersCount={interviewers.length}
			roundsCount={rounds.length}
			lastSynced={lastSynced}
			error={error}
		>
			<InterviewRoundTable rounds={rounds} />
		</DashboardLayout>
	)
}

export default InterviewRoundsPage
