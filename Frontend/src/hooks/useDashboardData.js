import { useEffect, useState } from 'react'
import {
	getApplicantProgress,
	getApplicants,
	getBackendStatus,
	getInterviewRounds,
	getInterviewers,
	getInterviewTypes,
	getRoles,
} from '../services/api'

const getEffectiveApplicantStatus = ({ status, latestRoundStatus, currentRound, latestRoundScheduledAt }) => {
	const normalizedStatus = String(status || '').toLowerCase()
	const normalizedRoundStatus = String(latestRoundStatus || '').toLowerCase()

	if (normalizedStatus === 'hold') return 'hold'
	if (normalizedRoundStatus === 'scheduled') {
		const scheduledTime = latestRoundScheduledAt ? new Date(latestRoundScheduledAt) : null
		if (scheduledTime && scheduledTime > new Date()) {
			return 'to be scheduled'
		}
		return 'inprogress'
	}
	if (normalizedRoundStatus === 'passed') return 'to be scheduled'
	if (normalizedRoundStatus === 'offered' || normalizedRoundStatus === 'completed') {
		return currentRound >= 3 ? 'offered' : 'to be scheduled'
	}
	if (normalizedRoundStatus === 'hold') return 'hold'
	if (normalizedRoundStatus === 'rejected') return 'rejected'

	if (normalizedStatus === 'inprogress' || normalizedStatus === 'in-progress') return 'inprogress'
	if (normalizedStatus === 'offered') return currentRound >= 3 ? 'offered' : 'to be scheduled'
	if (normalizedStatus === 'rejected') return 'rejected'
	if (normalizedStatus === 'to be scheduled' || normalizedStatus === 'tobescheduled') return 'to be scheduled'

	return normalizedStatus || 'new'
}

export function useDashboardData() {
	const [applicants, setApplicants] = useState([])
	const [interviewers, setInterviewers] = useState([])
	const [rounds, setRounds] = useState([])
	const [interviewTypes, setInterviewTypes] = useState([])
	const [roles, setRoles] = useState([])
	const [status, setStatus] = useState('Loading backend...')
	const [error, setError] = useState('')
	const [lastSynced, setLastSynced] = useState('')

	const loadData = async () => {
		try {
			const [applicantsResponse, interviewersResponse, roundsResponse, interviewTypesResponse, rolesResponse, statusResponse] =
				await Promise.all([
					getApplicants(),
					getInterviewers(),
					getInterviewRounds(),
					getInterviewTypes(),
					getRoles(),
					getBackendStatus(),
				])

			const applicantsWithProgress = await Promise.all(
				applicantsResponse.data.map(async (applicant) => {
					try {
						const progressResponse = await getApplicantProgress(applicant._id)
						const currentRound = progressResponse.data.currentRound ?? 0
						const latestRoundStatus = progressResponse.data.latestRound?.status || ''
						const syncedStatus = progressResponse.data.applicant?.status || applicant.status || ''
						const latestRoundScheduledAt = progressResponse.data.latestRound?.scheduledAt || ''
						const effectiveStatus = getEffectiveApplicantStatus({
							status: syncedStatus,
							latestRoundStatus,
							currentRound,
							latestRoundScheduledAt,
						})

						return {
							...applicant,
							status: syncedStatus,
							currentRound,
							currentRoundName: progressResponse.data.progressSummary || '',
							latestRoundStatus,
							effectiveStatus,
							latestRoundScheduledAt,
							latestRoundAt:
								progressResponse.data.latestRound?.updatedAt ||
								progressResponse.data.latestRound?.createdAt ||
								progressResponse.data.latestCompletedRound?.updatedAt ||
								'',
						}
					} catch {
						return {
							...applicant,
							currentRound: 0,
							currentRoundName: '',
							latestRoundStatus: '',
							effectiveStatus: getEffectiveApplicantStatus({
								status: applicant.status,
								latestRoundStatus: '',
								currentRound: 0,
								latestRoundScheduledAt: '',
							}),
							latestRoundScheduledAt: '',
							latestRoundAt: '',
						}
					}
				}),
			)

			setApplicants(applicantsWithProgress)
			setInterviewers(interviewersResponse.data)
			setRounds(roundsResponse.data)
			setInterviewTypes(interviewTypesResponse.data)
			setRoles(rolesResponse.data)
			setStatus(statusResponse.data)
			setError('')
			setLastSynced(new Date().toLocaleTimeString())
		} catch (requestError) {
			setError(requestError.message)
			setStatus('Backend connection failed')
		}
	}

	useEffect(() => {
		const initialSync = window.setTimeout(loadData, 0)
		const syncInterval = window.setInterval(loadData, 5000)

		return () => {
			window.clearTimeout(initialSync)
			window.clearInterval(syncInterval)
		}
	}, [])

	return {
		applicants,
		interviewers,
		rounds,
		interviewTypes,
		roles,
		status,
		error,
		lastSynced,
		refresh: loadData,
	}
}
