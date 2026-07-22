const getBadgeClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') {
		return 'status-badge status-badge--success'
	}
	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') {
		return 'status-badge status-badge--warning'
	}
	if (normalizedStatus === 'hold') return 'status-badge status-badge--info'
	if (normalizedStatus === 'offered') return 'status-badge status-badge--success'
	if (normalizedStatus === 'rejected') return 'status-badge status-badge--danger'
	return 'status-badge status-badge--warning'
}

const formatStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') return 'In Progress'
	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') return 'To Be Scheduled'
	if (normalizedStatus === 'hold') return 'Hold'
	if (normalizedStatus === 'offered') return 'Offered'
	if (normalizedStatus === 'rejected') return 'Rejected'
	return 'New'
}

export const getEffectiveApplicantStatus = (applicant) => {
	const normalizedStatus = String(applicant.status || '').toLowerCase()
	const latestRoundStatus = String(applicant.latestRoundStatus || '').toLowerCase()

	if (normalizedStatus === 'hold') {
		return 'hold'
	}

	if (latestRoundStatus === 'scheduled') {
		const scheduledTime = applicant.latestRoundScheduledAt ? new Date(applicant.latestRoundScheduledAt) : (applicant.latestRoundAt ? new Date(applicant.latestRoundAt) : null);
		if (scheduledTime && scheduledTime > new Date()) {
			return 'to be scheduled'; // Keeps it yellow/pending until the clock hits 12:15!
		}
		return 'inprogress';
	}

	if (latestRoundStatus === 'passed') {
		return 'to be scheduled'
	}

	if (latestRoundStatus === 'offered' || latestRoundStatus === 'completed') {
		return applicant.currentRound >= 3 ? 'offered' : 'to be scheduled'
	}

	if (latestRoundStatus === 'hold') {
		return 'hold'
	}

	if (latestRoundStatus === 'rejected') {
		return 'rejected'
	}

	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') {
		return 'to be scheduled'
	}

	if (normalizedStatus === 'offered' || normalizedStatus === 'completed') {
		return applicant.currentRound >= 3 ? 'offered' : 'to be scheduled'
	}

	if (normalizedStatus === 'rejected') {
		return 'rejected'
	}

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') {
		return 'inprogress'
	}

	if (applicant.currentRound > 0) {
		return 'inprogress'
	}

	return normalizedStatus || 'new'
}

const canCreateRound = (applicant) => {
	const latestRoundStatus = String(applicant.latestRoundStatus || '').toLowerCase()

	if (latestRoundStatus === 'scheduled') return false

	return ['new', 'to be scheduled', 'tobescheduled'].includes(
		String(getEffectiveApplicantStatus(applicant)).toLowerCase(),
	)
}

function ApplicantTable({ applicants, onDeleteApplicant, deletingApplicantId, onCreateRound, title = "Applicants" }) {
	console.log('Rendering ApplicantTable with applicants:', applicants)
	return (
		<section>
			<h2>{title}</h2>
			<table>
				<thead>
					<tr>
						<th>Name</th>
						<th>Email</th>
						<th>Phone</th>
						<th>Role</th>
						<th>Status</th>
						<th>Current Round</th>
						<th>Last activity</th>
						<th className="applicant-actions-cell">Actions</th>
					</tr>
				</thead>
				<tbody>
					{applicants.map((applicant) => (
						<tr key={applicant._id}>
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
							</td>
							<td>
								{(() => {
									const lastActiveTimestamp = applicant.latestRoundScheduledAt || applicant.latestRoundAt;

									if (lastActiveTimestamp) {
										const parsedDate = new Date(lastActiveTimestamp);
										if (!isNaN(parsedDate.getTime())) {
											return parsedDate.toLocaleString();
										}
									}
									return 'No activity yet';
								})()}
							</td>
							<td className="applicant-actions-cell">
								{canCreateRound(applicant) ? (
									<button
										type="button"
										className="table-action-button"
										onClick={() => onCreateRound(applicant)}
									>
										Schedule
									</button>
								) : null}
								<button
									style={{ marginTop: '8px' }}
									type="button"
									className="table-action-button table-action-button--danger"
									onClick={() => onDeleteApplicant(applicant)}
									disabled={deletingApplicantId === applicant._id}
								>
									{deletingApplicantId === applicant._id ? 'Deleting...' : 'Delete'}
								</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}

export default ApplicantTable
