const getApplicantBadgeClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'inprogress') return 'status-badge status-badge--success'
	if (normalizedStatus === 'rejected') return 'status-badge status-badge--danger'
	if (normalizedStatus === 'completed' || normalizedStatus === 'passed') {
		return 'status-badge status-badge--neutral'
	}
	return 'status-badge status-badge--warning'
}

const formatApplicantStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'inprogress') return 'In Progress'
	if (normalizedStatus === 'completed') return 'Completed'
	if (normalizedStatus === 'passed') return 'Passed'
	if (normalizedStatus === 'rejected') return 'Rejected'
	return 'New'
}

const getRoundStatusClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'scheduled') return 'status-badge status-badge--warning'
	if (normalizedStatus === 'completed' || normalizedStatus === 'passed') {
		return 'status-badge status-badge--success'
	}
	if (normalizedStatus === 'rejected') return 'status-badge status-badge--danger'
	return 'status-badge status-badge--neutral'
}

const formatRoundStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'scheduled') return 'Scheduled'
	if (normalizedStatus === 'completed') return 'Completed'
	if (normalizedStatus === 'passed') return 'Passed'
	if (normalizedStatus === 'rejected') return 'Rejected'
	return 'Unknown'
}

function InterviewRoundTable({ rounds }) {
	return (
		<section>
			<h2>Interview Rounds</h2>
			<table>
				<thead>
					<tr>
						<th>Applicant</th>
						<th>Applicant Status</th>
						<th>Interviewer</th>
						<th>Interviewer Status</th>
						<th>Round</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{rounds.map((round) => (
						<tr key={round._id}>
							<td>{round.applicant?.name || round.applicant?.fullName || 'N/A'}</td>
							<td>
								<span className={getApplicantBadgeClass(round.applicant?.status)}>
									{formatApplicantStatus(round.applicant?.status)}
								</span>
							</td>
							<td>{round.interviewer?.name || 'N/A'}</td>
							<td>
								<span className="status-badge status-badge--info">
									{String(round.interviewer?.status || 'available').replace(/^./, (char) => char.toUpperCase())}
								</span>
							</td>
							<td>{round.roundNumber ?? 'N/A'}</td>
							<td>
								<span className={getRoundStatusClass(round.status)}>{formatRoundStatus(round.status)}</span>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}

export default InterviewRoundTable
