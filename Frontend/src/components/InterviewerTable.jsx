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

function InterviewerTable({ interviewers }) {
	return (
		<section>
			<h2>Interviewers</h2>
			<table>
				<thead>
					<tr>
                        <th>ID</th>
						<th>Name</th>
						<th>Email</th>
						<th>Department</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{interviewers.map((interviewer) => (
						<tr key={interviewer._id}>
                            <td>{interviewer._id}</td>
							<td>{interviewer.name || 'N/A'}</td>
							<td>{interviewer.email || 'N/A'}</td>
							<td>{interviewer.department || 'N/A'}</td>
							<td>
								<span className={getBadgeClass(interviewer.status)}>{formatStatus(interviewer.status)}</span>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}

export default InterviewerTable
