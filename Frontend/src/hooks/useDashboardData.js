import { useEffect, useState } from 'react'
import {
	getApplicantProgress,
	getApplicants,
	getBackendStatus,
	getInterviewRounds,
	getInterviewers,
} from '../services/api'

export function useDashboardData() {
	const [applicants, setApplicants] = useState([])
	const [interviewers, setInterviewers] = useState([])
	const [rounds, setRounds] = useState([])
	const [status, setStatus] = useState('Loading backend...')
	const [error, setError] = useState('')
	const [lastSynced, setLastSynced] = useState('')

	const loadData = async () => {
		try {
			const [applicantsResponse, interviewersResponse, roundsResponse, statusResponse] =
				await Promise.all([
					getApplicants(),
					getInterviewers(),
					getInterviewRounds(),
					getBackendStatus(),
				])

			const applicantsWithProgress = await Promise.all(
				applicantsResponse.data.map(async (applicant) => {
					try {
						const progressResponse = await getApplicantProgress(applicant._id)
						const currentRound = progressResponse.data.currentRound ?? 0
						const activeRound = progressResponse.data.rounds?.find(
							(round) => round.roundNumber === currentRound,
						)

						return {
							...applicant,
							currentRound,
							currentRoundName: activeRound?.roundName || '',
						}
					} catch {
						return {
							...applicant,
							currentRound: 0,
							currentRoundName: '',
						}
					}
				}),
			)

			setApplicants(applicantsWithProgress)
			setInterviewers(interviewersResponse.data)
			setRounds(roundsResponse.data)
			setStatus(statusResponse.data)
			setError('')
			setLastSynced(new Date().toLocaleTimeString())
		} catch (requestError) {
			setError(requestError.message)
			setStatus('Backend connection failed')
		}
	}

	useEffect(() => {
		loadData()
		const syncInterval = setInterval(loadData, 5000)

		return () => clearInterval(syncInterval)
	}, [])

	return {
		applicants,
		interviewers,
		rounds,
		status,
		error,
		lastSynced,
		refresh: loadData,
	}
}