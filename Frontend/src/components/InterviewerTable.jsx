const getBadgeClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'assigned') return 'status-badge status-badge--success'
	return 'status-badge status-badge--info'
}

const formatStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'assigned') return 'Assigned'
	return 'Available'
}

function InterviewerTable({ interviewers, filterDate, rounds = [] }) {
	const getEffectiveStatus = (interviewer) => {
		if (!filterDate) {
			return interviewer.status;
		}

		const isAssigned = rounds.some((round) => {
			if (!round.scheduledAt || String(round.status).toLowerCase() !== 'scheduled') return false;
			
			const parsedDate = new Date(round.scheduledAt);
			const pad = (n) => String(n).padStart(2, '0');
			const roundDateLocal = `${parsedDate.getFullYear()}-${pad(parsedDate.getMonth() + 1)}-${pad(parsedDate.getDate())}`;
			
			const roundInterviewerId = String(round.interviewer?._id || round.interviewer);
			const currentInterviewerId = String(interviewer._id);
			
			return roundDateLocal === filterDate && roundInterviewerId === currentInterviewerId;
		});

		return isAssigned ? 'Assigned' : 'Available';
	};

	return (
		<section>
			<h2>Interviewers</h2>
			<table>
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Role</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{interviewers.map((interviewer) => {
						const effectiveStatus = getEffectiveStatus(interviewer);
						return (
							<tr key={interviewer._id}>
								<td>{interviewer.name || 'N/A'}</td>
								<td>{interviewer.email || 'N/A'}</td>
								<td>{interviewer.role || 'N/A'}</td>
								<td>
									<span className={getBadgeClass(effectiveStatus)}>{formatStatus(effectiveStatus)}</span>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</section>
	)
}

export default InterviewerTable
