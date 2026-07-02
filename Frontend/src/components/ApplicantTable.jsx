const getBadgeClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') {
		return 'status-badge status-badge--success'
	}
	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') {
		return 'status-badge status-badge--warning'
	}
	if (normalizedStatus === 'rejected') return 'status-badge status-badge--danger'
	if (normalizedStatus === 'completed') return 'status-badge status-badge--neutral'
	return 'status-badge status-badge--warning'
}

const formatStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') return 'In Progress'
	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') return 'To Be Scheduled'
	if (normalizedStatus === 'completed') return 'Completed'
	if (normalizedStatus === 'rejected') return 'Rejected'
	return 'New'
}

const formatDateTime = (value) => {
	if (!value) return ''

	const parsedDate = new Date(value)
	if (Number.isNaN(parsedDate.getTime())) return ''

	return parsedDate.toLocaleString()
}

const getEffectiveApplicantStatus = (applicant) => {
	const normalizedStatus = String(applicant.status || '').toLowerCase()

	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') {
		return 'to be scheduled'
	}

	if (normalizedStatus === 'completed') {
		return 'completed'
	}

	if (normalizedStatus === 'rejected') {
		return 'rejected'
	}

	const latestRoundStatus = String(applicant.latestRoundStatus || '').toLowerCase()
	if (latestRoundStatus === 'passed' || latestRoundStatus === 'completed') {
		return applicant.currentRound >= 3 ? 'completed' : 'to be scheduled'
	}

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') {
		return 'inprogress'
	}

	if (applicant.currentRound > 0) {
		return 'inprogress'
	}

	return normalizedStatus || 'new'
}

function ApplicantTable({ applicants }) {
	return (
		<section>
			<h2>Applicants</h2>
			<table>
				<thead>
					<tr>
                        <th>ID</th>
						<th>Name</th>
						<th>Email</th>
						<th>Phone</th>
						<th>Role</th>
                        <th>Status</th>
						<th>Current Round</th>
					</tr>
				</thead>
				<tbody>
					{applicants.map((applicant) => (
						<tr key={applicant._id}>
                            <td>{applicant._id}</td>
							<td>{applicant.name || applicant.fullName || 'N/A'}</td>
							<td>{applicant.email || 'N/A'}</td>
							<td>{applicant.phone || applicant.mobile || 'N/A'}</td>
							<td>{applicant.role || 'N/A'}</td>
							<td>
								<span className={getBadgeClass(getEffectiveApplicantStatus(applicant))}>
									{formatStatus(getEffectiveApplicantStatus(applicant))}
								</span>
							</td>
							<td>
								{applicant.currentRound > 0
									? applicant.currentRoundName || `Round ${applicant.currentRound}`
									: 'Not in interview'}
								{applicant.latestRoundAt ? (
									<div className="applicant-round-meta">{formatDateTime(applicant.latestRoundAt)}</div>
								) : null}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}

export default ApplicantTable
