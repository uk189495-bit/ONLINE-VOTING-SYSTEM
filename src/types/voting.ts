export type ElectionStatus = 'Active' | 'Closed';

export interface ElectionData {
  id: string;
  title: string;
  status: ElectionStatus;
  baseVoterCount: number;
  totalVotes: number;
  updatedAt?: unknown;
}

export interface Candidate {
  id: string;
  electionId: string;
  name: string;
  position: string;
  manifesto: string;
  photoUrl: string;
  votes: number;
  createdAt?: unknown;
}

export interface VoterRecord {
  uid: string;
  voterId: string;
  fullName: string;
  email: string;
  mobile: string;
  password?: string; // used only in local demo registration/login
  hasVoted: boolean;
  votedCandidateId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BallotRecord {
  voterUid: string;
  voterId: string;
  electionId: string;
  candidateId: string;
  candidateName: string;
  castAt?: unknown;
}

export const ELECTION_ID = 'campus-2026';
export const ADMIN_EMAIL = 'uk189495@gmail.com';

export const STITCH_IMAGES = {
  loginIllustration:
    'https://lh3.googleusercontent.com/aida/ALJJyrBcFsCOY4R-PwXAUZyxm1JCQZCs2J_eOw6mTKFTu13376nNcAUue3qBvn11qEQeDq5W4Qdj0zcaBGVcYMG9-z_pJsQzYJPUyWl7UzeOkpht8VNoIX4WgTb6KC9Iw96WLM4he4abC8ZrO9kLPcmbtCdTr6pEk7zeK9XFhdymzhBQm1Yl-8294f1Y0kEpWCqb1nH2QPzDQR3Xdn_xF_1qE5xp_E_0vvnr2bJDnlfw-j9lku5SGP12H99_VBbid3ExnEEueGc',
  priyaNair:
    'https://lh3.googleusercontent.com/aida/ALJJyrAaxHBXDC7RPMalN_MOz5lRkwB6FvnjYJT8FlREuDrZng7H9Delh-laTGSzgHboiNsCR-zCJb5QSnpuahis7DLGywCq4dsqXzpsKEdXq7l58Cy4hA76er7HbOdMF4OjvFcnxukPwGcMGE1nXhKkLG3o_sSfvDguaKf2PJIgCr9RXfjj6ki9lIV4RWQ7JaeoTc6GPkKu887B5BmmrAe67rvjEPhxS8Y_D26ZUKdJgdkZUCmkPizTk_jDag',
  arjunMehta:
    'https://lh3.googleusercontent.com/aida/ALJJyrCstMrsMLVZvbdGTn6RK_coEYmzpSdMAEonnrrl__mrZkF19q_VsrxUK6EcDR4bhUmHEsnMOXExx__gGYUsDU24tmBZjaBI0OmdsisWWFA1IyxJwvFvYa2SdUGt8FEBp-JWXWxVTf3Bw3WoiBT-OoUdXFddkNVlMstS2eEDoxwY4uI-8iR9QJbS1mw89cFDEzQDZY1STbAcVOOKQuyH-iU8tt22_QInekLJAfThx86qpDSsn3pmBdcEVQ',
  meeraKrishnan:
    'https://lh3.googleusercontent.com/aida/ALJJyrCOnRydZ8XIx5jvHUgC0-bYf4vz-lAzGKjTtlsuNRJIf_s-G9GoSlZzg6dfUBVOyFx7whg10VKyXhRDWnjz1MSEtZlYoIaGrnfsqo7hDv7_PRkaiugvmb2sDaZsfOkUAIMOs-uu2X-tOsoUbFyaZDFLLuKMV1XhVifhEe6sjT9ed8P2m_ljAaxzAqG2WoMyFNU4Yb-r9QTyb-5BLio54v1sb25vhdyIzEqNmKQQQH4Mkr4jAKqqdYY2nw',
};

export const DEFAULT_ELECTION: ElectionData = {
  id: ELECTION_ID,
  title: 'Student Council Election 2026',
  status: 'Active',
  baseVoterCount: 482,
  totalVotes: 347,
};

export const DEFAULT_CANDIDATES: Candidate[] = [
  {
    id: 'priya-nair',
    electionId: ELECTION_ID,
    name: 'Priya Nair',
    position: 'Student Council President',
    manifesto:
      'Advocating for 24/7 exam-week library access, transparent club budgets, and stronger campus placement support.',
    photoUrl: STITCH_IMAGES.priyaNair,
    votes: 148,
  },
  {
    id: 'arjun-mehta',
    electionId: ELECTION_ID,
    name: 'Arjun Mehta',
    position: 'Student Council President',
    manifesto:
      'Focused on upgrading campus Wi-Fi, expanding inter-college tech fests, and subsidizing student transit passes.',
    photoUrl: STITCH_IMAGES.arjunMehta,
    votes: 112,
  },
  {
    id: 'meera-krishnan',
    electionId: ELECTION_ID,
    name: 'Meera Krishnan',
    position: 'Student Council President',
    manifesto:
      'Committed to green campus initiatives, student mental wellness workshops, and open monthly town halls.',
    photoUrl: STITCH_IMAGES.meeraKrishnan,
    votes: 87,
  },
];

export type ReportCategory =
  | 'Voter ID Not Registered'
  | 'Candidate Issue'
  | 'Login / Password Error'
  | 'Ballot / Voting Error'
  | 'App Bug / Error'
  | 'Suggestion';

export type ReportStatus = 'Open' | 'Resolved';

export interface ReportRecord {
  id: string;
  reporterUid: string;
  voterId: string;
  reporterName: string;
  category: ReportCategory;
  subject: string;
  description: string;
  suggestedSolution: string;
  status: ReportStatus;
  adminSolution: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const REPORT_CATEGORIES: ReportCategory[] = [
  'Voter ID Not Registered',
  'Candidate Issue',
  'Login / Password Error',
  'Ballot / Voting Error',
  'App Bug / Error',
  'Suggestion',
];

export const DEFAULT_REPORTS: ReportRecord[] = [
  {
    id: 'rep-sample-01',
    reporterUid: 'demo-stu-2026-0412',
    voterId: 'STU-2026-0412',
    reporterName: 'Aarav Sharma',
    category: 'Voter ID Not Registered',
    subject: 'New transfer student ID not recognized on login',
    description:
      'Tried logging in with a freshly issued student ID before completing the registration form.',
    suggestedSolution: 'Show a direct link to Voter Registration when ID is missing.',
    status: 'Resolved',
    adminSolution:
      'Please register once on the Voter Registration page using your assigned Voter ID. Once submitted, your Voter ID is activated immediately for login and ballot access.',
  },
];

export const DEFAULT_VOTERS: VoterRecord[] = [
  {
    uid: 'demo-stu-2026-0412',
    voterId: 'STU-2026-0412',
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@campus.edu',
    mobile: '9876543210',
    password: 'campus2026',
    hasVoted: false,
    votedCandidateId: '',
  },
  {
    uid: 'demo-stu-2026-0104',
    voterId: 'STU-2026-0104',
    fullName: 'Rohan Verma',
    email: 'rohan.verma@campus.edu',
    mobile: '9811234567',
    password: 'campus2026',
    hasVoted: true,
    votedCandidateId: 'priya-nair',
  },
  {
    uid: 'demo-stu-2026-0219',
    voterId: 'STU-2026-0219',
    fullName: 'Ananya Patel',
    email: 'ananya.patel@campus.edu',
    mobile: '9845012398',
    password: 'campus2026',
    hasVoted: true,
    votedCandidateId: 'arjun-mehta',
  },
  {
    uid: 'demo-stu-2026-0358',
    voterId: 'STU-2026-0358',
    fullName: 'Kabir Joshi',
    email: 'kabir.joshi@campus.edu',
    mobile: '9900112233',
    password: 'campus2026',
    hasVoted: true,
    votedCandidateId: 'meera-krishnan',
  },
];
