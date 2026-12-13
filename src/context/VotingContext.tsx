import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  ADMIN_EMAIL,
  BallotRecord,
  Candidate,
  DEFAULT_CANDIDATES,
  DEFAULT_ELECTION,
  DEFAULT_REPORTS,
  DEFAULT_VOTERS,
  ELECTION_ID,
  ElectionData,
  ElectionStatus,
  ReportCategory,
  ReportRecord,
  VoterRecord,
} from '../types/voting';

const STORAGE_KEYS = {
  election: 'ovs_election_v1',
  candidates: 'ovs_candidates_v1',
  voters: 'ovs_voters_v1',
  reports: 'ovs_reports_v1',
  sessionVoterId: 'ovs_session_voter_id_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function slugifyId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9\-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || `cand-${Date.now()}`;
}

export interface RegisterInput {
  fullName: string;
  voterId: string;
  email: string;
  mobile: string;
  password: string;
}

export interface SubmitReportInput {
  reporterName: string;
  voterId: string;
  category: ReportCategory;
  subject: string;
  description: string;
  suggestedSolution?: string;
}

interface VotingContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  isAdminUser: boolean;
  cloudSynced: boolean;
  cloudBootstrapped: boolean;
  election: ElectionData;
  candidates: Candidate[];
  voters: VoterRecord[];
  reports: ReportRecord[];
  activeVoter: VoterRecord | null;
  ballot: BallotRecord | null;
  totalRegisteredVoters: number;
  loading: boolean;
  actionBusy: boolean;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOutAll: () => Promise<void>;
  registerVoter: (input: RegisterInput) => Promise<{ ok: boolean; error?: string; message?: string }>;
  loginWithVoterId: (voterId: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  castVote: (candidateId: string) => Promise<{ ok: boolean; error?: string; message?: string }>;
  addCandidate: (name: string, position: string, manifesto?: string) => Promise<{ ok: boolean; error?: string }>;
  removeCandidate: (candidateId: string) => Promise<{ ok: boolean; error?: string }>;
  setElectionStatus: (status: ElectionStatus) => Promise<{ ok: boolean; error?: string }>;
  initializeCloudElection: () => Promise<{ ok: boolean; error?: string; message?: string }>;
  submitReport: (input: SubmitReportInput) => Promise<{ ok: boolean; error?: string; message?: string }>;
  resolveReport: (reportId: string, adminSolution: string) => Promise<{ ok: boolean; error?: string }>;
  reopenReport: (reportId: string) => Promise<{ ok: boolean; error?: string }>;
  deleteReport: (reportId: string) => Promise<{ ok: boolean; error?: string }>;
}

const VotingContext = createContext<VotingContextValue | undefined>(undefined);

export function VotingProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudBootstrapped, setCloudBootstrapped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);

  const [localElection, setLocalElection] = useState<ElectionData>(() =>
    readStorage(STORAGE_KEYS.election, DEFAULT_ELECTION),
  );
  const [localCandidates, setLocalCandidates] = useState<Candidate[]>(() =>
    readStorage(STORAGE_KEYS.candidates, DEFAULT_CANDIDATES),
  );
  const [localVoters, setLocalVoters] = useState<VoterRecord[]>(() =>
    readStorage(STORAGE_KEYS.voters, DEFAULT_VOTERS),
  );
  const [localReports, setLocalReports] = useState<ReportRecord[]>(() =>
    readStorage(STORAGE_KEYS.reports, DEFAULT_REPORTS),
  );
  const [sessionVoterId, setSessionVoterId] = useState<string>(() =>
    readStorage(STORAGE_KEYS.sessionVoterId, 'STU-2026-0412'),
  );

  const [cloudElection, setCloudElection] = useState<ElectionData | null>(null);
  const [cloudCandidates, setCloudCandidates] = useState<Candidate[] | null>(null);
  const [cloudVoter, setCloudVoter] = useState<VoterRecord | null>(null);
  const [cloudVotersList, setCloudVotersList] = useState<VoterRecord[] | null>(null);
  const [cloudReports, setCloudReports] = useState<ReportRecord[] | null>(null);
  const [cloudBallot, setCloudBallot] = useState<BallotRecord | null>(null);

  const isAdminUser = useMemo(() => {
    return Boolean(
      firebaseUser &&
        firebaseUser.emailVerified &&
        firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
    );
  }, [firebaseUser]);

  // Persist local demo state
  useEffect(() => {
    writeStorage(STORAGE_KEYS.election, localElection);
  }, [localElection]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.candidates, localCandidates);
  }, [localCandidates]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.voters, localVoters);
  }, [localVoters]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.reports, localReports);
  }, [localReports]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.sessionVoterId, sessionVoterId);
  }, [sessionVoterId]);

  // Auth Readiness Gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setCloudVoter(null);
        setCloudBallot(null);
        setCloudVotersList(null);
      }
    });
    return unsub;
  }, []);

  // Subscribe to public election document and candidate list
  useEffect(() => {
    const electionRef = doc(db, 'elections', ELECTION_ID);
    const unsubElection = onSnapshot(
      electionRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setCloudElection({
            id: snap.id,
            title: String(data.title || DEFAULT_ELECTION.title),
            status: data.status === 'Closed' ? 'Closed' : 'Active',
            baseVoterCount: Number(data.baseVoterCount ?? DEFAULT_ELECTION.baseVoterCount),
            totalVotes: Number(data.totalVotes ?? 0),
            updatedAt: data.updatedAt,
          });
          setCloudBootstrapped(true);
        } else {
          setCloudElection(null);
          setCloudBootstrapped(false);
        }
        setLoading(false);
      },
      (error) => {
        console.warn('Election snapshot unavailable, using baseline view:', error.message);
        setLoading(false);
      },
    );

    const candQuery = query(
      collection(db, 'candidates'),
      where('electionId', '==', ELECTION_ID),
      limit(50),
    );
    const unsubCandidates = onSnapshot(
      candQuery,
      (snap) => {
        if (!snap.empty) {
          const items: Candidate[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              electionId: String(data.electionId || ELECTION_ID),
              name: String(data.name || ''),
              position: String(data.position || 'Student Council President'),
              manifesto: String(data.manifesto || ''),
              photoUrl: String(data.photoUrl || ''),
              votes: Number(data.votes ?? 0),
              createdAt: data.createdAt,
            };
          });
          setCloudCandidates(items);
        } else {
          setCloudCandidates(null);
        }
      },
      (error) => {
        console.warn('Candidates snapshot unavailable, using baseline view:', error.message);
      },
    );

    return () => {
      unsubElection();
      unsubCandidates();
    };
  }, []);

  // Load authenticated voter profile, ballot, and (if admin) voters roster
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    let cancelled = false;
    async function fetchUserData(uid: string) {
      try {
        const voterSnap = await getDoc(doc(db, 'voters', uid));
        if (!cancelled) {
          if (voterSnap.exists()) {
            const d = voterSnap.data();
            setCloudVoter({
              uid: String(d.uid || uid),
              voterId: String(d.voterId || ''),
              fullName: String(d.fullName || firebaseUser?.displayName || 'Verified Voter'),
              email: String(d.email || firebaseUser?.email || ''),
              mobile: String(d.mobile || '9876543210'),
              hasVoted: Boolean(d.hasVoted),
              votedCandidateId: String(d.votedCandidateId || ''),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            });
          } else {
            setCloudVoter(null);
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `voters/${uid}`);
      }

      try {
        const ballotSnap = await getDoc(doc(db, 'ballots', uid));
        if (!cancelled) {
          if (ballotSnap.exists()) {
            const b = ballotSnap.data();
            setCloudBallot({
              voterUid: String(b.voterUid || uid),
              voterId: String(b.voterId || ''),
              electionId: String(b.electionId || ELECTION_ID),
              candidateId: String(b.candidateId || ''),
              candidateName: String(b.candidateName || ''),
              castAt: b.castAt,
            });
          } else {
            setCloudBallot(null);
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `ballots/${uid}`);
      }
    }

    void fetchUserData(firebaseUser.uid);

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser]);

  // Load admin voters list when signed in as admin
  const refreshAdminVoters = useCallback(async () => {
    if (!authReady || !firebaseUser || !isAdminUser) return;
    try {
      const votersSnap = await getDocs(query(collection(db, 'voters'), limit(50)));
      const list: VoterRecord[] = votersSnap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          voterId: String(data.voterId || ''),
          fullName: String(data.fullName || ''),
          email: String(data.email || ''),
          mobile: String(data.mobile || ''),
          hasVoted: Boolean(data.hasVoted),
          votedCandidateId: String(data.votedCandidateId || ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      setCloudVotersList(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'voters');
    }
  }, [authReady, firebaseUser, isAdminUser]);

  // Load reports (all reports for admin, own reports for signed-in voter)
  const refreshCloudReports = useCallback(async () => {
    if (!authReady || !firebaseUser) {
      setCloudReports(null);
      return;
    }
    try {
      const q = isAdminUser
        ? query(collection(db, 'reports'), limit(50))
        : query(
            collection(db, 'reports'),
            where('reporterUid', '==', firebaseUser.uid),
            limit(50),
          );
      const snap = await getDocs(q);
      const items: ReportRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          reporterUid: String(data.reporterUid || ''),
          voterId: String(data.voterId || ''),
          reporterName: String(data.reporterName || ''),
          category: (data.category as ReportCategory) || 'App Bug / Error',
          subject: String(data.subject || ''),
          description: String(data.description || ''),
          suggestedSolution: String(data.suggestedSolution || ''),
          status: data.status === 'Resolved' ? 'Resolved' : 'Open',
          adminSolution: String(data.adminSolution || ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      setCloudReports(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'reports');
    }
  }, [authReady, firebaseUser, isAdminUser]);

  useEffect(() => {
    if (authReady && firebaseUser) {
      void refreshCloudReports();
    } else {
      setCloudReports(null);
    }
  }, [authReady, firebaseUser, refreshCloudReports]);

  useEffect(() => {
    if (isAdminUser) {
      void refreshAdminVoters();
    }
  }, [isAdminUser, refreshAdminVoters]);

  const cloudSynced = Boolean(cloudBootstrapped && cloudElection);

  const election: ElectionData = useMemo(() => {
    if (cloudSynced && cloudElection) return cloudElection;
    return localElection;
  }, [cloudSynced, cloudElection, localElection]);

  const candidates: Candidate[] = useMemo(() => {
    if (cloudSynced && cloudCandidates && cloudCandidates.length > 0) {
      return cloudCandidates;
    }
    return localCandidates;
  }, [cloudSynced, cloudCandidates, localCandidates]);

  const voters: VoterRecord[] = useMemo(() => {
    if (cloudSynced && cloudVotersList && cloudVotersList.length > 0) {
      return cloudVotersList;
    }
    return localVoters;
  }, [cloudSynced, cloudVotersList, localVoters]);

  const reports: ReportRecord[] = useMemo(() => {
    if (firebaseUser && cloudReports) {
      return cloudReports;
    }
    return localReports;
  }, [firebaseUser, cloudReports, localReports]);

  const activeVoter: VoterRecord | null = useMemo(() => {
    if (firebaseUser) {
      if (cloudVoter) return cloudVoter;
      const fallbackId = `STU-2026-${firebaseUser.uid.slice(0, 4).toUpperCase()}`;
      return {
        uid: firebaseUser.uid,
        voterId: fallbackId,
        fullName: firebaseUser.displayName || 'Verified Student Voter',
        email: firebaseUser.email || 'voter@campus.edu',
        mobile: '9876543210',
        hasVoted: Boolean(cloudBallot),
        votedCandidateId: cloudBallot?.candidateId || '',
      };
    }
    const found = localVoters.find(
      (v) => v.voterId.toLowerCase() === sessionVoterId.toLowerCase(),
    );
    return found || localVoters[0] || null;
  }, [firebaseUser, cloudVoter, cloudBallot, localVoters, sessionVoterId]);

  const totalRegisteredVoters = useMemo(() => {
    if (cloudSynced && cloudElection) {
      const extraVoters = Math.max(0, (cloudVotersList?.length || 0) - DEFAULT_VOTERS.length);
      return cloudElection.baseVoterCount + extraVoters;
    }
    const extraLocal = Math.max(0, localVoters.length - DEFAULT_VOTERS.length);
    return localElection.baseVoterCount + extraLocal;
  }, [cloudSynced, cloudElection, cloudVotersList, localVoters.length, localElection.baseVoterCount]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return { ok: Boolean(result.user) };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      return { ok: false, error: msg };
    }
  }, []);

  const signOutAll = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    setSessionVoterId('STU-2026-0412');
  }, []);

  const initializeCloudElection = useCallback(async () => {
    if (!firebaseUser || !isAdminUser) {
      return {
        ok: false,
        error: 'Please sign in with the verified admin Google account to initialize Cloud Firestore.',
      };
    }
    setActionBusy(true);
    try {
      const batch = writeBatch(db);
      const electionRef = doc(db, 'elections', ELECTION_ID);
      batch.set(electionRef, {
        title: localElection.title.slice(0, 120),
        status: localElection.status,
        baseVoterCount: localElection.baseVoterCount,
        totalVotes: localElection.totalVotes,
        updatedAt: serverTimestamp(),
      });

      for (const c of localCandidates.slice(0, 10)) {
        const candRef = doc(db, 'candidates', slugifyId(c.id || c.name));
        batch.set(candRef, {
          electionId: ELECTION_ID,
          name: c.name.slice(0, 100),
          position: c.position.slice(0, 100),
          manifesto: (c.manifesto || '').slice(0, 500),
          photoUrl: (c.photoUrl || '').slice(0, 600),
          votes: c.votes,
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await refreshAdminVoters();
      return { ok: true, message: 'Cloud Firestore initialized with Campus Election 2026 data.' };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'elections/campus-2026');
    } finally {
      setActionBusy(false);
    }
  }, [firebaseUser, isAdminUser, localElection, localCandidates, refreshAdminVoters]);

  const registerVoter = useCallback(
    async (input: RegisterInput) => {
      const fullName = input.fullName.trim().slice(0, 100);
      const voterId = input.voterId.trim().toUpperCase().replace(/[^A-Z0-9\-]/g, '').slice(0, 32);
      const email = input.email.trim().slice(0, 160);
      const mobile = input.mobile.trim().replace(/[^0-9+\-\s]/g, '').slice(0, 20);
      const password = input.password;

      if (!fullName || voterId.length < 3 || !email.includes('@') || mobile.length < 7 || password.length < 6) {
        return {
          ok: false,
          error: 'Please enter valid details (Voter ID 3+ chars, valid email, 7+ digit mobile, 6+ char password).',
        };
      }

      setActionBusy(true);
      try {
        if (firebaseUser && firebaseUser.emailVerified && cloudSynced) {
          const uid = firebaseUser.uid;
          const voterRef = doc(db, 'voters', uid);
          const existingSnap = await getDoc(voterRef);
          if (existingSnap.exists()) {
            await updateDoc(voterRef, {
              voterId,
              fullName,
              email,
              mobile,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(voterRef, {
              uid,
              voterId,
              fullName,
              email,
              mobile,
              hasVoted: false,
              votedCandidateId: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          setCloudVoter({
            uid,
            voterId,
            fullName,
            email,
            mobile,
            hasVoted: existingSnap.exists() ? Boolean(existingSnap.data().hasVoted) : false,
            votedCandidateId: existingSnap.exists()
              ? String(existingSnap.data().votedCandidateId || '')
              : '',
          });
        }

        // Also update local voter directory for Voter ID + Password login
        const duplicate = localVoters.some(
          (v) => v.voterId.toLowerCase() === voterId.toLowerCase(),
        );
        if (duplicate && !firebaseUser) {
          return {
            ok: false,
            error: `Voter ID ${voterId} is already registered. Please log in instead.`,
          };
        }

        const newVoter: VoterRecord = {
          uid: firebaseUser?.uid || `local-${voterId.toLowerCase()}`,
          voterId,
          fullName,
          email,
          mobile,
          password,
          hasVoted: false,
          votedCandidateId: '',
        };

        setLocalVoters((prev) => [newVoter, ...prev.filter((v) => v.voterId !== voterId)]);
        setSessionVoterId(voterId);

        return {
          ok: true,
          message: `Registration successful for ${fullName} (${voterId}). You can now proceed to Voter Login.`,
        };
      } catch (error) {
        if (firebaseUser) {
          handleFirestoreError(error, OperationType.WRITE, `voters/${firebaseUser.uid}`);
        }
        return { ok: false, error: 'Unable to complete registration.' };
      } finally {
        setActionBusy(false);
      }
    },
    [firebaseUser, cloudSynced, localVoters],
  );

  const loginWithVoterId = useCallback(
    async (rawVoterId: string, password: string) => {
      const voterId = rawVoterId.trim();
      if (!voterId || !password) {
        return { ok: false, error: 'Please enter both your Voter ID and password.' };
      }
      const match = localVoters.find(
        (v) => v.voterId.toLowerCase() === voterId.toLowerCase(),
      );
      if (!match) {
        return {
          ok: false,
          error: `No registered voter found with ID "${voterId}". Please register a new account first.`,
        };
      }
      if (match.password && match.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      setSessionVoterId(match.voterId);
      return { ok: true };
    },
    [localVoters],
  );

  const castVote = useCallback(
    async (candidateId: string) => {
      if (election.status !== 'Active') {
        return { ok: false, error: 'This election is currently closed. Voting is paused.' };
      }
      const targetCandidate = candidates.find((c) => c.id === candidateId);
      if (!targetCandidate) {
        return { ok: false, error: 'Selected candidate could not be found.' };
      }
      if (activeVoter?.hasVoted) {
        return { ok: false, error: 'You have already cast your vote in this election.' };
      }

      setActionBusy(true);
      try {
        if (firebaseUser && firebaseUser.emailVerified && cloudSynced) {
          const uid = firebaseUser.uid;
          const voterRef = doc(db, 'voters', uid);
          const voterSnap = await getDoc(voterRef);
          const safeVoterId = (activeVoter?.voterId || `STU-2026-${uid.slice(0, 4).toUpperCase()}`)
            .replace(/[^A-Za-z0-9\-]/g, '')
            .slice(0, 32);

          if (!voterSnap.exists()) {
            await setDoc(voterRef, {
              uid,
              voterId: safeVoterId,
              fullName: (firebaseUser.displayName || 'Verified Student Voter').slice(0, 100),
              email: (firebaseUser.email || 'voter@campus.edu').slice(0, 160),
              mobile: '9876543210',
              hasVoted: false,
              votedCandidateId: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          const batch = writeBatch(db);
          batch.set(doc(db, 'ballots', uid), {
            voterUid: uid,
            voterId: safeVoterId,
            electionId: ELECTION_ID,
            candidateId: targetCandidate.id,
            candidateName: targetCandidate.name.slice(0, 100),
            castAt: serverTimestamp(),
          });
          batch.update(doc(db, 'candidates', targetCandidate.id), {
            votes: increment(1),
          });
          batch.update(doc(db, 'elections', ELECTION_ID), {
            totalVotes: increment(1),
            updatedAt: serverTimestamp(),
          });
          batch.update(voterRef, {
            hasVoted: true,
            votedCandidateId: targetCandidate.id,
            updatedAt: serverTimestamp(),
          });

          await batch.commit();

          const updatedBallot: BallotRecord = {
            voterUid: uid,
            voterId: safeVoterId,
            electionId: ELECTION_ID,
            candidateId: targetCandidate.id,
            candidateName: targetCandidate.name,
          };
          setCloudBallot(updatedBallot);
          setCloudVoter((prev) =>
            prev
              ? { ...prev, hasVoted: true, votedCandidateId: targetCandidate.id }
              : {
                  uid,
                  voterId: safeVoterId,
                  fullName: firebaseUser.displayName || 'Verified Student Voter',
                  email: firebaseUser.email || 'voter@campus.edu',
                  mobile: '9876543210',
                  hasVoted: true,
                  votedCandidateId: targetCandidate.id,
                },
          );
          return {
            ok: true,
            message: `Thank you! Your vote for ${targetCandidate.name} has been recorded securely.`,
          };
        }

        // Local demo mode fallback
        setLocalCandidates((prev) =>
          prev.map((c) => (c.id === targetCandidate.id ? { ...c, votes: c.votes + 1 } : c)),
        );
        setLocalElection((prev) => ({ ...prev, totalVotes: prev.totalVotes + 1 }));
        setLocalVoters((prev) =>
          prev.map((v) =>
            v.voterId.toLowerCase() === (activeVoter?.voterId || '').toLowerCase()
              ? { ...v, hasVoted: true, votedCandidateId: targetCandidate.id }
              : v,
          ),
        );
        return {
          ok: true,
          message: `Thank you! Your vote for ${targetCandidate.name} has been recorded securely.`,
        };
      } catch (error) {
        if (firebaseUser && cloudSynced) {
          handleFirestoreError(error, OperationType.WRITE, 'ballots');
        }
        return { ok: false, error: 'Failed to submit vote.' };
      } finally {
        setActionBusy(false);
      }
    },
    [election.status, candidates, activeVoter, firebaseUser, cloudSynced],
  );

  const addCandidate = useCallback(
    async (rawName: string, rawPosition: string, rawManifesto = '') => {
      const name = rawName.trim().slice(0, 100);
      const position = rawPosition.trim().slice(0, 100);
      const manifesto =
        rawManifesto.trim().slice(0, 500) ||
        'Committed to transparent student governance, campus innovation, and student welfare.';
      if (!name || !position) {
        return { ok: false, error: 'Candidate name and position are required.' };
      }

      const id = `${slugifyId(name)}-${Date.now().toString(36).slice(-4)}`;
      setActionBusy(true);
      try {
        if (cloudSynced && isAdminUser) {
          await setDoc(doc(db, 'candidates', id), {
            electionId: ELECTION_ID,
            name,
            position,
            manifesto,
            photoUrl: '',
            votes: 0,
            createdAt: serverTimestamp(),
          });
          return { ok: true };
        }

        if (cloudSynced && !isAdminUser) {
          return {
            ok: false,
            error: 'Sign in with the verified Admin Google account to modify Cloud Firestore candidates.',
          };
        }

        const newCand: Candidate = {
          id,
          electionId: ELECTION_ID,
          name,
          position,
          manifesto,
          photoUrl: '',
          votes: 0,
        };
        setLocalCandidates((prev) => [...prev, newCand]);
        return { ok: true };
      } catch (error) {
        if (cloudSynced) {
          handleFirestoreError(error, OperationType.CREATE, `candidates/${id}`);
        }
        return { ok: false, error: 'Failed to add candidate.' };
      } finally {
        setActionBusy(false);
      }
    },
    [cloudSynced, isAdminUser],
  );

  const removeCandidate = useCallback(
    async (candidateId: string) => {
      setActionBusy(true);
      try {
        if (cloudSynced && isAdminUser) {
          await deleteDoc(doc(db, 'candidates', candidateId));
          return { ok: true };
        }
        if (cloudSynced && !isAdminUser) {
          return {
            ok: false,
            error: 'Sign in with the verified Admin Google account to remove candidates.',
          };
        }
        setLocalCandidates((prev) => prev.filter((c) => c.id !== candidateId));
        return { ok: true };
      } catch (error) {
        if (cloudSynced) {
          handleFirestoreError(error, OperationType.DELETE, `candidates/${candidateId}`);
        }
        return { ok: false, error: 'Failed to remove candidate.' };
      } finally {
        setActionBusy(false);
      }
    },
    [cloudSynced, isAdminUser],
  );

  const setElectionStatus = useCallback(
    async (status: ElectionStatus) => {
      setActionBusy(true);
      try {
        if (cloudSynced && isAdminUser) {
          await updateDoc(doc(db, 'elections', ELECTION_ID), {
            status,
            updatedAt: serverTimestamp(),
          });
          return { ok: true };
        }
        if (cloudSynced && !isAdminUser) {
          return {
            ok: false,
            error: 'Sign in with the verified Admin Google account to change election status.',
          };
        }
        setLocalElection((prev) => ({ ...prev, status }));
        return { ok: true };
      } catch (error) {
        if (cloudSynced) {
          handleFirestoreError(error, OperationType.UPDATE, `elections/${ELECTION_ID}`);
        }
        return { ok: false, error: 'Failed to update election status.' };
      } finally {
        setActionBusy(false);
      }
    },
    [cloudSynced, isAdminUser],
  );

  const submitReport = useCallback(
    async (input: SubmitReportInput) => {
      const reporterName = input.reporterName.trim().slice(0, 100);
      const voterId = input.voterId.trim().toUpperCase().replace(/[^A-Za-z0-9\-]/g, '').slice(0, 32);
      const subject = input.subject.trim().slice(0, 140);
      const description = input.description.trim().slice(0, 1000);
      const suggestedSolution = (input.suggestedSolution || '').trim().slice(0, 500);

      if (!reporterName || subject.length < 3 || description.length < 5) {
        return {
          ok: false,
          error: 'Please enter your name, a brief subject (3+ chars), and an issue description (5+ chars).',
        };
      }

      const reportId = `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setActionBusy(true);
      try {
        if (firebaseUser && firebaseUser.emailVerified) {
          await setDoc(doc(db, 'reports', reportId), {
            reporterUid: firebaseUser.uid,
            voterId,
            reporterName,
            category: input.category,
            subject,
            description,
            suggestedSolution,
            status: 'Open',
            adminSolution: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await refreshCloudReports();
          return {
            ok: true,
            message: 'Report submitted to the Admin Help Desk. You can track the solution status below.',
          };
        }

        const newReport: ReportRecord = {
          id: reportId,
          reporterUid: activeVoter?.uid || 'guest-reporter',
          voterId,
          reporterName,
          category: input.category,
          subject,
          description,
          suggestedSolution,
          status: 'Open',
          adminSolution: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setLocalReports((prev) => [newReport, ...prev]);
        return {
          ok: true,
          message: 'Report submitted to the Admin Help Desk. Admin can now review and resolve it.',
        };
      } catch (error) {
        if (firebaseUser) {
          handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
        }
        return { ok: false, error: 'Failed to submit report.' };
      } finally {
        setActionBusy(false);
      }
    },
    [firebaseUser, activeVoter, refreshCloudReports],
  );

  const resolveReport = useCallback(
    async (reportId: string, rawSolution: string) => {
      const adminSolution = rawSolution.trim().slice(0, 1000);
      if (adminSolution.length < 3) {
        return { ok: false, error: 'Please enter a clear solution note before resolving.' };
      }

      setActionBusy(true);
      try {
        if (firebaseUser && isAdminUser) {
          await updateDoc(doc(db, 'reports', reportId), {
            status: 'Resolved',
            adminSolution,
            updatedAt: serverTimestamp(),
          });
          await refreshCloudReports();
          return { ok: true };
        }
        if (firebaseUser && !isAdminUser) {
          return {
            ok: false,
            error: 'Sign in with the verified Admin Google account to resolve cloud reports.',
          };
        }

        setLocalReports((prev) =>
          prev.map((r) =>
            r.id === reportId
              ? { ...r, status: 'Resolved', adminSolution, updatedAt: new Date().toISOString() }
              : r,
          ),
        );
        return { ok: true };
      } catch (error) {
        if (firebaseUser) {
          handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
        }
        return { ok: false, error: 'Failed to resolve report.' };
      } finally {
        setActionBusy(false);
      }
    },
    [firebaseUser, isAdminUser, refreshCloudReports],
  );

  const reopenReport = useCallback(
    async (reportId: string) => {
      setActionBusy(true);
      try {
        if (firebaseUser && isAdminUser) {
          await updateDoc(doc(db, 'reports', reportId), {
            status: 'Open',
            adminSolution: '',
            updatedAt: serverTimestamp(),
          });
          await refreshCloudReports();
          return { ok: true };
        }
        setLocalReports((prev) =>
          prev.map((r) =>
            r.id === reportId
              ? { ...r, status: 'Open', adminSolution: '', updatedAt: new Date().toISOString() }
              : r,
          ),
        );
        return { ok: true };
      } catch (error) {
        if (firebaseUser) {
          handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
        }
        return { ok: false, error: 'Failed to reopen report.' };
      } finally {
        setActionBusy(false);
      }
    },
    [firebaseUser, isAdminUser, refreshCloudReports],
  );

  const deleteReport = useCallback(
    async (reportId: string) => {
      setActionBusy(true);
      try {
        if (firebaseUser && isAdminUser) {
          await deleteDoc(doc(db, 'reports', reportId));
          await refreshCloudReports();
          return { ok: true };
        }
        setLocalReports((prev) => prev.filter((r) => r.id !== reportId));
        return { ok: true };
      } catch (error) {
        if (firebaseUser) {
          handleFirestoreError(error, OperationType.DELETE, `reports/${reportId}`);
        }
        return { ok: false, error: 'Failed to delete report.' };
      } finally {
        setActionBusy(false);
      }
    },
    [firebaseUser, isAdminUser, refreshCloudReports],
  );

  const value: VotingContextValue = {
    authReady,
    firebaseUser,
    isAdminUser,
    cloudSynced,
    cloudBootstrapped,
    election,
    candidates,
    voters,
    reports,
    activeVoter,
    ballot: cloudBallot,
    totalRegisteredVoters,
    loading,
    actionBusy,
    signInWithGoogle,
    signOutAll,
    registerVoter,
    loginWithVoterId,
    castVote,
    addCandidate,
    removeCandidate,
    setElectionStatus,
    initializeCloudElection,
    submitReport,
    resolveReport,
    reopenReport,
    deleteReport,
  };

  return <VotingContext.Provider value={value}>{children}</VotingContext.Provider>;
}

export function useVoting() {
  const ctx = useContext(VotingContext);
  if (!ctx) {
    throw new Error('useVoting must be used inside VotingProvider');
  }
  return ctx;
}
