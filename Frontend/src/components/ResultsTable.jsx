import { useEffect, useMemo, useState } from 'react'
import { updateInterviewRound } from '../services/api'

const roundStatusOptions = ['Scheduled', 'Completed', 'Passed', 'Rejected']

const formatDateTime = (value) => {
	if (!value) return 'N/A'

	const parsedDate = new Date(value)

	if (Number.isNaN(parsedDate.getTime())) return 'N/A'

	return parsedDate.toLocaleString()
}

const getRoundStatusClass = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'scheduled') return 'status-badge status-badge--warning'
	if (normalizedStatus === 'completed') return 'status-badge status-badge--info'
	if (normalizedStatus === 'passed') return 'status-badge status-badge--success'
	if (normalizedStatus === 'rejected') return 'status-badge status-badge--danger'
	return 'status-badge status-badge--neutral'
}

const formatRoundStatus = (status) => {
	const normalizedStatus = String(status || '').toLowerCase()

	if (normalizedStatus === 'scheduled') return 'Scheduled'
	if (normalizedStatus === 'completed') return 'Completed'
	if (normalizedStatus === 'passed') return 'Promoted'
	if (normalizedStatus === 'rejected') return 'Rejected'
	return 'Unknown'
}

const getStageLabel = (round) => {
	const roundLabel = round?.roundNumber ? `Round ${round.roundNumber}` : 'Round'
	return round?.roundName ? `${roundLabel} · ${round.roundName}` : roundLabel
}

const getLatestRoundByApplicant = (rounds) => {
	const latestRounds = new Map()

	rounds.forEach((round) => {
		const applicantId = round.applicant?._id || round.applicant
		if (!applicantId) return

		const existingRound = latestRounds.get(applicantId)
		const currentSortValue = new Date(round.updatedAt || round.createdAt || 0).getTime()
		const existingSortValue = existingRound
			? new Date(existingRound.updatedAt || existingRound.createdAt || 0).getTime()
			: -1

		if (!existingRound || round.roundNumber > existingRound.roundNumber || currentSortValue >= existingSortValue) {
			latestRounds.set(applicantId, round)
		}
	})

	return Array.from(latestRounds.values()).sort((left, right) => {
		const leftValue = new Date(left.updatedAt || left.createdAt || 0).getTime()
		const rightValue = new Date(right.updatedAt || right.createdAt || 0).getTime()
		return rightValue - leftValue
	})
}

function ResultsTable({ rounds, refresh }) {
	const latestRounds = useMemo(() => getLatestRoundByApplicant(rounds), [rounds])
	const [drafts, setDrafts] = useState({})
	const [savingRoundId, setSavingRoundId] = useState('')
	const [message, setMessage] = useState('')
	const [error, setError] = useState('')

	useEffect(() => {
		setDrafts((currentDrafts) => {
			const nextDrafts = { ...currentDrafts }

			latestRounds.forEach((round) => {
				if (!nextDrafts[round._id]) {
					nextDrafts[round._id] = {
						status: round.status || 'Scheduled',
						feedback: round.feedback || '',
					}
				}
			})

			return nextDrafts
		})
	}, [latestRounds])

	const handleFieldChange = (roundId, field, value) => {
		setDrafts((currentDrafts) => ({
			...currentDrafts,
			[roundId]: {
				...currentDrafts[roundId],
				[field]: value,
			},
		}))
	}

	const handleSave = async (round) => {
		const draft = drafts[round._id]
		if (!draft) return

		setSavingRoundId(round._id)
		setMessage('')
		setError('')

		try {
			const response = await updateInterviewRound(round._id, {
				status: draft.status,
				feedback: draft.feedback,
			})
			setDrafts((currentDrafts) => ({
				...currentDrafts,
				[round._id]: {
					status: response.data.status || draft.status,
					feedback: response.data.feedback ?? draft.feedback,
				},
			}))
			setMessage(`Updated ${round.applicant?.name || 'applicant'} result.`)
			await refresh()
		} catch (updateError) {
			setError(updateError.response?.data?.message || updateError.message)
		} finally {
			setSavingRoundId('')
		}
	}

	return (
		<section>
			<div className="section-header">
				<h2>Results</h2>
				<p>
					Review the latest round for each applicant, add interviewer feedback, and promote or reject the candidate.
				</p>
			</div>

			{message ? <p className="results-message results-message--success">{message}</p> : null}
			{error ? <p className="results-message results-message--error">{error}</p> : null}

			<table className="results-table">
				<thead>
					<tr>
						<th>Candidate</th>
						<th>Current Stage</th>
						<th>Round Detail</th>
						<th>Scheduled With</th>
						<th>Last Activity</th>
						<th>Status</th>
						<th>Feedback</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{latestRounds.length === 0 ? (
						<tr>
							<td colSpan="8">
								<div className="dashboard-empty">No interview results available yet.</div>
							</td>
						</tr>
					) : (
						latestRounds.map((round) => {
							const draft = drafts[round._id] || {}
							return (
								<tr key={round._id}>
									<td>
										<div className="results-person">
											<strong>{round.applicant?.name || round.applicant?.fullName || 'N/A'}</strong>
											<span>{round.applicant?.email || 'No email available'}</span>
										</div>
									</td>
									<td>{getStageLabel(round)}</td>
									<td>{round.roundName || 'N/A'}</td>
									<td>
										<div className="results-person">
											<strong>{round.interviewer?.name || 'N/A'}</strong>
											<span>{round.interviewer?.role || round.interviewer?.email || 'Interviewer'}</span>
										</div>
									</td>
									<td>{formatDateTime(round.updatedAt || round.createdAt || round.scheduledAt)}</td>
									<td>
										<span className={getRoundStatusClass(draft.status || round.status)}>
											{formatRoundStatus(draft.status || round.status)}
										</span>
									</td>
									<td>
										<textarea
											className="results-feedback"
											value={draft.feedback || ''}
											onChange={(event) => handleFieldChange(round._id, 'feedback', event.target.value)}
											placeholder="Add feedback for this round"
										/>
									</td>
									<td>
										<div className="results-actions">
											<select
												className="results-status-select"
												value={draft.status || round.status}
												onChange={(event) => handleFieldChange(round._id, 'status', event.target.value)}
											>
												{roundStatusOptions.map((option) => (
													<option key={option} value={option}>
														{option}
													</option>
												))}
											</select>
											<button
												type="button"
												className="hero-button results-save-button"
												onClick={() => handleSave(round)}
												disabled={savingRoundId === round._id}
											>
												{savingRoundId === round._id ? 'Saving...' : 'Save'}
											</button>
										</div>
									</td>
								</tr>
							)
						})
					)}
				</tbody>
			</table>
		</section>
	)
}

export default ResultsTable