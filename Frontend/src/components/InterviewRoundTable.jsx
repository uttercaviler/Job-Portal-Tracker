const getRoundStatusClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'scheduled') return 'status-badge status-badge--warning'
	if (normalizedStatus === 'hold') return 'status-badge status-badge--info'
	if (normalizedStatus === 'completed' || normalizedStatus === 'passed' || normalizedStatus === 'offered') {
		return 'status-badge status-badge--success'
	}
	if (normalizedStatus === 'rejected') return 'status-badge status-badge--danger'
	return 'status-badge status-badge--neutral'
}

const formatRoundStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'scheduled') return 'Scheduled'
	if (normalizedStatus === 'hold') return 'Hold'
	if (normalizedStatus === 'completed') return 'Offered'
	if (normalizedStatus === 'passed') return 'Move to Next Round'
	if (normalizedStatus === 'offered') return 'Offered'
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
						<th>Interviewer</th>						
						<th>Round</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{rounds.map((round) => (
						<tr key={round._id}>
							<td>{round.applicant?.name || round.applicant?.fullName || 'N/A'}</td>
							<td>{round.interviewer?.name || 'N/A'}</td>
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
