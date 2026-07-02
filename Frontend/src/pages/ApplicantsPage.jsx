import ApplicantTable from '../components/ApplicantTable'
import DashboardLayout from '../components/DashboardLayout'
import { useDashboardData } from '../hooks/useDashboardData'

function ApplicantsPage() {
	const { applicants, interviewers, rounds, error, lastSynced } = useDashboardData()

	return (
		<DashboardLayout
			applicantsCount={applicants.length}
			interviewersCount={interviewers.length}
			roundsCount={rounds.length}
			lastSynced={lastSynced}
			error={error}
		>
			<ApplicantTable applicants={applicants} />
		</DashboardLayout>
	)
}

export default ApplicantsPage