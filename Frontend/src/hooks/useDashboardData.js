import { useEffect, useState } from 'react'
import {
	getApplicantProgress,
	getApplicants,
	getBackendStatus,
	getInterviewRounds,
	getInterviewers,
	getInterviewTypes,
} from '../services/api'

export function useDashboardData() {
	const [applicants, setApplicants] = useState([])
	const [interviewers, setInterviewers] = useState([])
	const [rounds, setRounds] = useState([])
	const [interviewTypes, setInterviewTypes] = useState([])
	const [status, setStatus] = useState('Loading backend...')
	const [error, setError] = useState('')
	const [lastSynced, setLastSynced] = useState('')

	const loadData = async () => {
		try {
			const [applicantsResponse, interviewersResponse, roundsResponse, interviewTypesResponse, statusResponse] =
				await Promise.all([
					getApplicants(),
					getInterviewers(),
					getInterviewRounds(),
					getInterviewTypes(),
					getBackendStatus(),
				])

			const applicantsWithProgress = await Promise.all(
				applicantsResponse.data.map(async (applicant) => {
					try {
						const progressResponse = await getApplicantProgress(applicant._id)
						const currentRound = progressResponse.data.currentRound ?? 0

						return {
							...applicant,
							currentRound,
							currentRoundName: progressResponse.data.progressSummary || '',
							latestRoundStatus: progressResponse.data.latestRound?.status || '',
							latestRoundAt:
								progressResponse.data.latestCompletedRound?.updatedAt ||
								progressResponse.data.latestRound?.updatedAt ||
								progressResponse.data.latestRound?.createdAt ||
								'',
						}
					} catch {
						return {
							...applicant,
							currentRound: 0,
							currentRoundName: '',
							latestRoundStatus: '',
							latestRoundAt: '',
						}
					}
				}),
			)

			setApplicants(applicantsWithProgress)
			setInterviewers(interviewersResponse.data)
			setRounds(roundsResponse.data)
			setInterviewTypes(interviewTypesResponse.data)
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
		status,
		error,
		lastSynced,
		refresh: loadData,
	}
}
