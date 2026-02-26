'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiHome, FiClipboard, FiMessageSquare, FiInbox, FiUsers, FiStar, FiChevronDown, FiChevronRight, FiPlus, FiSearch, FiBell, FiSettings, FiSend, FiPaperclip, FiCheck, FiX, FiAlertCircle, FiClock, FiUser, FiGrid, FiList, FiFilter, FiMoreVertical, FiEdit, FiTrash2, FiArrowRight, FiArrowUp, FiCalendar, FiFileText, FiTrendingUp, FiExternalLink, FiMail, FiHash, FiFlag, FiCheckCircle, FiActivity, FiZap, FiLoader, FiUpload, FiMenu, FiLogOut, FiChevronLeft, FiTag, FiAward, FiTarget, FiRefreshCw, FiThumbsUp, FiThumbsDown, FiEye, FiMessageCircle, FiBookmark, FiBarChart2, FiLayers, FiSliders } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'

// ──────────────────────── CONSTANTS ────────────────────────
const AGENT_TASK = '69a07f8a37338bab9db7e02a'
const AGENT_REVIEW = '69a07f6645e0c19ad0f5a48f'
const AGENT_COMM = '69a07f8a20f2d8662ce27ad0'

type Role = 'Manager' | 'Employee' | 'Intern'
type Section = 'dashboard' | 'tasks' | 'submissions' | 'chat' | 'inbox' | 'team'

const GLASS = 'backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-md'
const GLASS_CARD = `${GLASS} rounded-[0.875rem]`

// ──────────────────────── MOCK DATA ────────────────────────
const TEAM_MEMBERS = [
  { id: '1', name: 'Sarah Chen', role: 'Manager' as Role, department: 'Engineering', status: 'Online', initials: 'SC', color: 'bg-blue-500', tasksAssigned: 4, completionRate: 92 },
  { id: '2', name: 'Marcus Johnson', role: 'Manager' as Role, department: 'Design', status: 'Online', initials: 'MJ', color: 'bg-emerald-500', tasksAssigned: 3, completionRate: 88 },
  { id: '3', name: 'Emily Rodriguez', role: 'Employee' as Role, department: 'Engineering', status: 'Online', initials: 'ER', color: 'bg-violet-500', tasksAssigned: 5, completionRate: 95 },
  { id: '4', name: 'James Park', role: 'Employee' as Role, department: 'Engineering', status: 'Away', initials: 'JP', color: 'bg-amber-500', tasksAssigned: 3, completionRate: 80 },
  { id: '5', name: 'Lisa Wang', role: 'Employee' as Role, department: 'Design', status: 'Online', initials: 'LW', color: 'bg-rose-500', tasksAssigned: 4, completionRate: 90 },
  { id: '6', name: 'David Kim', role: 'Employee' as Role, department: 'Marketing', status: 'Offline', initials: 'DK', color: 'bg-cyan-500', tasksAssigned: 2, completionRate: 85 },
  { id: '7', name: 'Ana Torres', role: 'Intern' as Role, department: 'Engineering', status: 'Online', initials: 'AT', color: 'bg-pink-500', tasksAssigned: 2, completionRate: 75 },
  { id: '8', name: 'Ryan Cooper', role: 'Intern' as Role, department: 'Design', status: 'Away', initials: 'RC', color: 'bg-indigo-500', tasksAssigned: 1, completionRate: 70 },
]

interface TaskItem {
  id: string; title: string; description: string; priority: 'Critical' | 'High' | 'Medium' | 'Low';
  assignee: string; assigneeInitials: string; assigneeColor: string; status: 'todo' | 'in-progress' | 'review' | 'done';
  dueDate: string; tags: string[];
}

const INITIAL_TASKS: TaskItem[] = [
  { id: 't1', title: 'Redesign user onboarding flow', description: 'Improve the first-time user experience with guided setup wizard', priority: 'Critical', assignee: 'Emily Rodriguez', assigneeInitials: 'ER', assigneeColor: 'bg-violet-500', status: 'in-progress', dueDate: '2026-03-01', tags: ['UX', 'Frontend'] },
  { id: 't2', title: 'API rate limiting implementation', description: 'Add rate limiting middleware to all public API endpoints', priority: 'High', assignee: 'James Park', assigneeInitials: 'JP', assigneeColor: 'bg-amber-500', status: 'in-progress', dueDate: '2026-03-05', tags: ['Backend', 'Security'] },
  { id: 't3', title: 'Design system documentation', description: 'Document all component variants, tokens, and usage guidelines', priority: 'Medium', assignee: 'Lisa Wang', assigneeInitials: 'LW', assigneeColor: 'bg-rose-500', status: 'todo', dueDate: '2026-03-10', tags: ['Design', 'Docs'] },
  { id: 't4', title: 'Quarterly performance report', description: 'Compile Q4 metrics and create presentation for stakeholders', priority: 'High', assignee: 'Sarah Chen', assigneeInitials: 'SC', assigneeColor: 'bg-blue-500', status: 'review', dueDate: '2026-02-28', tags: ['Reporting'] },
  { id: 't5', title: 'Mobile responsive fixes', description: 'Fix layout issues on tablet and mobile viewports', priority: 'Medium', assignee: 'Ana Torres', assigneeInitials: 'AT', assigneeColor: 'bg-pink-500', status: 'todo', dueDate: '2026-03-08', tags: ['Frontend', 'Bug'] },
  { id: 't6', title: 'Database migration script', description: 'Write migration scripts for schema v3 upgrade', priority: 'Critical', assignee: 'James Park', assigneeInitials: 'JP', assigneeColor: 'bg-amber-500', status: 'todo', dueDate: '2026-03-03', tags: ['Backend', 'Database'] },
  { id: 't7', title: 'User feedback survey analysis', description: 'Analyze Q4 user feedback survey results and create summary', priority: 'Low', assignee: 'Ryan Cooper', assigneeInitials: 'RC', assigneeColor: 'bg-indigo-500', status: 'in-progress', dueDate: '2026-03-15', tags: ['Research'] },
  { id: 't8', title: 'CI/CD pipeline optimization', description: 'Reduce build times by optimizing Docker layers and caching', priority: 'Medium', assignee: 'Emily Rodriguez', assigneeInitials: 'ER', assigneeColor: 'bg-violet-500', status: 'done', dueDate: '2026-02-25', tags: ['DevOps'] },
  { id: 't9', title: 'Accessibility audit', description: 'Conduct WCAG 2.1 AA audit of all main application screens', priority: 'High', assignee: 'Lisa Wang', assigneeInitials: 'LW', assigneeColor: 'bg-rose-500', status: 'review', dueDate: '2026-03-02', tags: ['A11y', 'QA'] },
  { id: 't10', title: 'Update privacy policy', description: 'Revise privacy policy to comply with latest GDPR guidelines', priority: 'Low', assignee: 'David Kim', assigneeInitials: 'DK', assigneeColor: 'bg-cyan-500', status: 'done', dueDate: '2026-02-20', tags: ['Legal'] },
  { id: 't11', title: 'Implement dark mode', description: 'Add dark mode toggle using CSS variables and theme provider', priority: 'Medium', assignee: 'Ana Torres', assigneeInitials: 'AT', assigneeColor: 'bg-pink-500', status: 'todo', dueDate: '2026-03-12', tags: ['Frontend', 'UX'] },
  { id: 't12', title: 'Client meeting prep', description: 'Prepare demo environment and slides for Acme Corp meeting', priority: 'High', assignee: 'Marcus Johnson', assigneeInitials: 'MJ', assigneeColor: 'bg-emerald-500', status: 'in-progress', dueDate: '2026-02-27', tags: ['Client'] },
]

interface SubmissionItem {
  id: string; title: string; description: string; submitter: string; submitterInitials: string;
  submitterColor: string; submittedDate: string; status: 'Pending Review' | 'Approved' | 'Needs Revision';
  content: string; attachments: number;
}

const INITIAL_SUBMISSIONS: SubmissionItem[] = [
  { id: 's1', title: 'Q4 Marketing Campaign Report', description: 'Comprehensive analysis of Q4 campaign performance across all channels', submitter: 'David Kim', submitterInitials: 'DK', submitterColor: 'bg-cyan-500', submittedDate: '2026-02-24', status: 'Pending Review', content: 'The Q4 marketing campaign achieved a 23% increase in lead generation compared to Q3. Social media engagement rose by 45%, with LinkedIn being the top-performing platform. Email open rates averaged 28.5%, above industry benchmarks. Key highlights include the product launch webinar (1,200 attendees) and the holiday promotion (15% conversion rate). Areas for improvement include SEO performance and paid search ROI.', attachments: 3 },
  { id: 's2', title: 'Frontend Architecture Proposal', description: 'Proposal for migrating to micro-frontend architecture', submitter: 'Emily Rodriguez', submitterInitials: 'ER', submitterColor: 'bg-violet-500', submittedDate: '2026-02-23', status: 'Approved', content: 'This proposal outlines a phased migration from our monolithic React app to a micro-frontend architecture using Module Federation. Phase 1 covers extracting the dashboard module. Phase 2 handles the settings and admin panels. Phase 3 addresses shared component libraries. Estimated timeline: 4 months. Expected benefits include independent deployment, team autonomy, and faster build times.', attachments: 2 },
  { id: 's3', title: 'Brand Guidelines Update', description: 'Updated brand guidelines with new color palette and typography', submitter: 'Lisa Wang', submitterInitials: 'LW', submitterColor: 'bg-rose-500', submittedDate: '2026-02-22', status: 'Pending Review', content: 'Updated brand guidelines incorporating the refreshed visual identity. Changes include a modernized color palette with improved accessibility contrast ratios, updated typography system using Inter and Playfair Display, refined iconography style, and new illustration guidelines. All changes maintain backward compatibility with existing marketing materials.', attachments: 5 },
  { id: 's4', title: 'Intern Onboarding Checklist', description: 'Completed onboarding tasks and initial training documentation', submitter: 'Ana Torres', submitterInitials: 'AT', submitterColor: 'bg-pink-500', submittedDate: '2026-02-21', status: 'Needs Revision', content: 'Completed all onboarding modules including: development environment setup, codebase walkthrough, coding standards review, and first PR submission. Still pending: security training module and cross-team introductions. Notes: Would benefit from more hands-on pair programming sessions with senior developers.', attachments: 1 },
  { id: 's5', title: 'Security Audit Findings', description: 'Results from the bi-annual security assessment', submitter: 'James Park', submitterInitials: 'JP', submitterColor: 'bg-amber-500', submittedDate: '2026-02-20', status: 'Approved', content: 'The bi-annual security audit identified 3 low-severity and 1 medium-severity vulnerability. All findings have been documented with remediation steps. The medium-severity issue (SQL injection in legacy reporting endpoint) has been patched. Low-severity items include outdated dependencies (2), and an XSS vector in admin comments. Overall security posture rated B+ (up from B in previous audit).', attachments: 4 },
]

interface ChatMessage {
  id: string; sender: string; senderInitials: string; senderColor: string;
  content: string; timestamp: string; channel: string;
}

const CHAT_CHANNELS = ['general', 'engineering', 'design', 'announcements']

const CHAT_MESSAGES: ChatMessage[] = [
  { id: 'm1', sender: 'Sarah Chen', senderInitials: 'SC', senderColor: 'bg-blue-500', content: 'Good morning everyone! Quick reminder: standup is at 9:30 today.', timestamp: '9:02 AM', channel: 'general' },
  { id: 'm2', sender: 'Marcus Johnson', senderInitials: 'MJ', senderColor: 'bg-emerald-500', content: 'The new design system components are ready for review. Check the Figma link in #design.', timestamp: '9:15 AM', channel: 'general' },
  { id: 'm3', sender: 'Emily Rodriguez', senderInitials: 'ER', senderColor: 'bg-violet-500', content: 'Has anyone tested the new API changes on staging? Getting some unexpected 404s.', timestamp: '9:22 AM', channel: 'engineering' },
  { id: 'm4', sender: 'James Park', senderInitials: 'JP', senderColor: 'bg-amber-500', content: 'Yes, I pushed a fix for that last night. Try pulling latest from main.', timestamp: '9:25 AM', channel: 'engineering' },
  { id: 'm5', sender: 'Lisa Wang', senderInitials: 'LW', senderColor: 'bg-rose-500', content: 'New icon set uploaded to the shared drive. 48 icons in total, all in SVG format.', timestamp: '9:30 AM', channel: 'design' },
  { id: 'm6', sender: 'Sarah Chen', senderInitials: 'SC', senderColor: 'bg-blue-500', content: 'Team all-hands meeting moved to Thursday 2pm. Please update your calendars.', timestamp: '10:00 AM', channel: 'announcements' },
  { id: 'm7', sender: 'Ana Torres', senderInitials: 'AT', senderColor: 'bg-pink-500', content: 'Just finished the responsive fixes for the dashboard. PR is up for review.', timestamp: '10:15 AM', channel: 'engineering' },
  { id: 'm8', sender: 'David Kim', senderInitials: 'DK', senderColor: 'bg-cyan-500', content: 'Can someone review the copy for the new landing page? Shared in the doc.', timestamp: '10:30 AM', channel: 'general' },
  { id: 'm9', sender: 'Ryan Cooper', senderInitials: 'RC', senderColor: 'bg-indigo-500', content: 'Working through the color accessibility audit. Findings so far look promising.', timestamp: '10:45 AM', channel: 'design' },
  { id: 'm10', sender: 'Marcus Johnson', senderInitials: 'MJ', senderColor: 'bg-emerald-500', content: 'Sprint retro notes are posted. Please add your feedback before EOD.', timestamp: '11:00 AM', channel: 'announcements' },
]

const DM_CONTACTS = [
  { name: 'Sarah Chen', initials: 'SC', color: 'bg-blue-500', lastMessage: 'Can you review the proposal?', unread: 2 },
  { name: 'Emily Rodriguez', initials: 'ER', color: 'bg-violet-500', lastMessage: 'PR looks good, approved!', unread: 0 },
  { name: 'Marcus Johnson', initials: 'MJ', color: 'bg-emerald-500', lastMessage: 'Meeting at 3pm works for me', unread: 1 },
]

interface InboxItem {
  id: string; type: 'mention' | 'task' | 'announcement' | 'message';
  title: string; preview: string; timestamp: string; read: boolean; from: string;
}

const INITIAL_INBOX: InboxItem[] = [
  { id: 'i1', type: 'mention', title: 'Mentioned in #engineering', preview: '@you Can you look at the failing CI tests on the feature branch?', timestamp: '10 min ago', read: false, from: 'Emily Rodriguez' },
  { id: 'i2', type: 'task', title: 'Task assigned: Mobile responsive fixes', preview: 'Sarah Chen assigned you a Medium priority task due March 8', timestamp: '25 min ago', read: false, from: 'Sarah Chen' },
  { id: 'i3', type: 'announcement', title: 'All-hands meeting rescheduled', preview: 'The all-hands meeting has been moved to Thursday 2pm this week', timestamp: '1 hour ago', read: false, from: 'Sarah Chen' },
  { id: 'i4', type: 'task', title: 'Review requested: Accessibility audit', preview: 'Lisa Wang is requesting your review on the accessibility audit findings', timestamp: '2 hours ago', read: true, from: 'Lisa Wang' },
  { id: 'i5', type: 'message', title: 'Direct message from Marcus Johnson', preview: 'Hey, do you have time to discuss the design system updates today?', timestamp: '3 hours ago', read: true, from: 'Marcus Johnson' },
  { id: 'i6', type: 'mention', title: 'Mentioned in #design', preview: '@you What do you think about the new icon set? Any feedback?', timestamp: '4 hours ago', read: true, from: 'Lisa Wang' },
  { id: 'i7', type: 'task', title: 'Task completed: CI/CD pipeline optimization', preview: 'Emily Rodriguez marked the task as completed', timestamp: '5 hours ago', read: true, from: 'Emily Rodriguez' },
  { id: 'i8', type: 'announcement', title: 'New security policy update', preview: 'Updated security guidelines have been published. Please review by end of week.', timestamp: 'Yesterday', read: true, from: 'James Park' },
  { id: 'i9', type: 'message', title: 'Direct message from Ana Torres', preview: 'Hi! I had a question about the frontend architecture. Do you have a moment?', timestamp: 'Yesterday', read: true, from: 'Ana Torres' },
  { id: 'i10', type: 'task', title: 'Submission approved: Security Audit Findings', preview: 'Sarah Chen approved the security audit findings submission', timestamp: 'Yesterday', read: true, from: 'Sarah Chen' },
]

const ACTIVITY_FEED = [
  { id: 'a1', user: 'Emily Rodriguez', action: 'completed', target: 'CI/CD pipeline optimization', time: '30 min ago', icon: 'check' as const },
  { id: 'a2', user: 'Lisa Wang', action: 'submitted', target: 'Brand Guidelines Update', time: '1 hour ago', icon: 'upload' as const },
  { id: 'a3', user: 'James Park', action: 'commented on', target: 'API rate limiting PR', time: '2 hours ago', icon: 'message' as const },
  { id: 'a4', user: 'Sarah Chen', action: 'assigned', target: 'Mobile responsive fixes', time: '3 hours ago', icon: 'assign' as const },
  { id: 'a5', user: 'Marcus Johnson', action: 'approved', target: 'Frontend Architecture Proposal', time: '4 hours ago', icon: 'approve' as const },
  { id: 'a6', user: 'Ana Torres', action: 'opened PR for', target: 'Dashboard responsive fixes', time: '5 hours ago', icon: 'code' as const },
  { id: 'a7', user: 'Ryan Cooper', action: 'started', target: 'User feedback survey analysis', time: 'Yesterday', icon: 'start' as const },
]

// ──────────────────────── HELPERS ────────────────────────
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function priorityColor(p: string): string {
  switch (p?.toLowerCase()) {
    case 'critical': return 'bg-red-100 text-red-700 border-red-200'
    case 'high': return 'bg-orange-100 text-orange-700 border-orange-200'
    case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    case 'low': return 'bg-green-100 text-green-700 border-green-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function statusColor(s: string): string {
  switch (s) {
    case 'Pending Review': return 'bg-amber-100 text-amber-700 border-amber-200'
    case 'Approved': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
    case 'Needs Revision': return 'bg-red-100 text-red-700 border-red-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function scoreColor(score: number): string {
  if (score >= 8) return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  if (score >= 6) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  return 'bg-red-100 text-red-700 border-red-200'
}

function getInboxIcon(type: string) {
  switch (type) {
    case 'mention': return <FiHash className="w-4 h-4 text-blue-500" />
    case 'task': return <FiClipboard className="w-4 h-4 text-violet-500" />
    case 'announcement': return <FiBell className="w-4 h-4 text-amber-500" />
    case 'message': return <FiMessageSquare className="w-4 h-4 text-emerald-500" />
    default: return <FiInbox className="w-4 h-4 text-gray-500" />
  }
}

function getActivityIcon(icon: string) {
  switch (icon) {
    case 'check': return <FiCheckCircle className="w-4 h-4 text-emerald-500" />
    case 'upload': return <FiUpload className="w-4 h-4 text-blue-500" />
    case 'message': return <FiMessageSquare className="w-4 h-4 text-violet-500" />
    case 'assign': return <FiUser className="w-4 h-4 text-amber-500" />
    case 'approve': return <FiThumbsUp className="w-4 h-4 text-emerald-500" />
    case 'code': return <FiFileText className="w-4 h-4 text-rose-500" />
    case 'start': return <FiActivity className="w-4 h-4 text-cyan-500" />
    default: return <FiActivity className="w-4 h-4 text-gray-500" />
  }
}

function getStatusDot(status: string) {
  switch (status) {
    case 'Online': return 'bg-emerald-400'
    case 'Away': return 'bg-amber-400'
    case 'Offline': return 'bg-gray-300'
    default: return 'bg-gray-300'
  }
}

// ──────────────────────── ERROR BOUNDARY ────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ──────────────────────── MAIN PAGE ────────────────────────
export default function Page() {
  // Navigation & Role
  const [activeSection, setActiveSection] = useState<Section>('dashboard')
  const [role, setRole] = useState<Role>('Manager')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleData, setSampleData] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Task Board
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS)
  const [createTaskOpen, setCreateTaskOpen] = useState(false)
  const [aiTaskOpen, setAiTaskOpen] = useState(false)
  const [aiTaskInput, setAiTaskInput] = useState('')
  const [aiTaskLoading, setAiTaskLoading] = useState(false)
  const [aiTaskResult, setAiTaskResult] = useState<Record<string, any> | null>(null)
  const [aiTaskError, setAiTaskError] = useState('')
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium' as string, assignee: '', dueDate: '' })

  // Submissions
  const [submissions, setSubmissions] = useState<SubmissionItem[]>(INITIAL_SUBMISSIONS)
  const [expandedSubmission, setExpandedSubmission] = useState<string | null>(null)
  const [aiReviewOpen, setAiReviewOpen] = useState(false)
  const [aiReviewTarget, setAiReviewTarget] = useState<SubmissionItem | null>(null)
  const [aiReviewLoading, setAiReviewLoading] = useState(false)
  const [aiReviewResult, setAiReviewResult] = useState<Record<string, any> | null>(null)
  const [aiReviewError, setAiReviewError] = useState('')
  const [submitWorkOpen, setSubmitWorkOpen] = useState(false)
  const [newSubmission, setNewSubmission] = useState({ title: '', description: '', content: '' })

  // Chat
  const [activeChannel, setActiveChannel] = useState('general')
  const [chatInput, setChatInput] = useState('')
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>(CHAT_MESSAGES)
  const [aiComposeOpen, setAiComposeOpen] = useState(false)
  const [aiComposeInput, setAiComposeInput] = useState('')
  const [aiComposeLoading, setAiComposeLoading] = useState(false)
  const [aiComposeResult, setAiComposeResult] = useState<Record<string, any> | null>(null)
  const [aiComposeError, setAiComposeError] = useState('')
  const [emailRecipient, setEmailRecipient] = useState('')
  const [emailSendStatus, setEmailSendStatus] = useState('')

  // Inbox
  const [inboxItems, setInboxItems] = useState<InboxItem[]>(INITIAL_INBOX)
  const [inboxFilter, setInboxFilter] = useState('all')

  // Team
  const [teamSearch, setTeamSearch] = useState('')
  const [teamDeptFilter, setTeamDeptFilter] = useState('all')

  // Agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // ─── Sample data effect ───
  useEffect(() => {
    if (sampleData) {
      setAiTaskResult({
        task_title: 'Implement SSO Authentication',
        task_description: 'Add Single Sign-On support using SAML 2.0 for enterprise clients. This should integrate with existing auth middleware and support both IdP-initiated and SP-initiated flows.',
        priority: 'High',
        suggested_assignee: 'Emily Rodriguez',
        assignee_reasoning: 'Emily has extensive experience with authentication systems and has the bandwidth this sprint. She recently completed the OAuth2 integration project successfully.',
        subtasks: [
          { title: 'Research SAML 2.0 libraries', description: 'Evaluate available Node.js SAML libraries', estimated_hours: 4 },
          { title: 'Design auth flow', description: 'Create sequence diagrams for SSO flow', estimated_hours: 3 },
          { title: 'Implement SAML middleware', description: 'Build Express middleware for SAML assertions', estimated_hours: 12 },
          { title: 'Testing and QA', description: 'Write integration tests and manual QA', estimated_hours: 6 },
        ],
        estimated_duration: '3-4 days',
        priority_reasoning: 'Enterprise clients are requesting SSO as a prerequisite for contract renewal. Two major accounts have this as a blocker.',
        tags: ['Authentication', 'Security', 'Enterprise'],
        notification_message: 'New task assigned: Implement SSO Authentication - Priority: High. Please review subtasks and estimated timeline.',
      })
      setAiReviewResult({
        overall_score: '8.5',
        recommendation: 'Approve with minor revisions',
        summary: 'Strong submission demonstrating thorough analysis and clear presentation. The Q4 campaign report covers all key metrics comprehensively with actionable insights.',
        strengths: ['Comprehensive data coverage across all channels', 'Clear visualization of trends', 'Actionable recommendations for Q1', 'Well-structured executive summary'],
        improvements: [{ area: 'SEO Analysis', suggestion: 'Include more granular keyword performance data and competitor comparison' }, { area: 'Budget Allocation', suggestion: 'Add cost-per-acquisition breakdown by channel for better ROI visibility' }],
        completeness_assessment: 'Report covers 90% of expected metrics. Missing: detailed cohort analysis and customer lifetime value projections.',
        quality_notes: 'Writing is clear and professional. Charts are well-formatted. Data sources are properly cited.',
        feedback_for_submitter: 'Excellent work on the Q4 report, David. The campaign performance analysis is thorough and the recommendations are actionable. Please add the SEO keyword breakdown and CPA data before final approval.',
      })
      setAiComposeResult({
        message_type: 'Team Update',
        subject: 'Sprint 24 Progress Update',
        body: 'Hi team,\n\nQuick update on Sprint 24 progress:\n\n**Completed:**\n- CI/CD pipeline optimization (build times reduced by 40%)\n- Security audit findings addressed\n\n**In Progress:**\n- User onboarding redesign (70% complete)\n- API rate limiting (on track for Friday)\n\n**Blockers:**\n- Need design review for onboarding flow by Wednesday\n\nPlease flag any concerns in standup tomorrow.\n\nBest,\nSarah',
        tone: 'Professional, concise',
        suggested_recipients: 'Engineering team, Product managers',
        key_points: ['CI/CD optimization completed', 'Security audit addressed', 'Onboarding redesign in progress', 'Design review needed by Wednesday'],
        action_items: ['Design team: review onboarding flow', 'Flag concerns in standup', 'API rate limiting target: Friday'],
        send_ready: 'Yes',
      })
    } else {
      setAiTaskResult(null)
      setAiReviewResult(null)
      setAiComposeResult(null)
    }
  }, [sampleData])

  // ─── Agent calls ───
  const handleAiTask = useCallback(async () => {
    if (!aiTaskInput.trim()) return
    setAiTaskLoading(true)
    setAiTaskError('')
    setAiTaskResult(null)
    setActiveAgentId(AGENT_TASK)
    try {
      const result = await callAIAgent(aiTaskInput, AGENT_TASK)
      if (result.success) {
        setAiTaskResult(result?.response?.result ?? {})
      } else {
        setAiTaskError(result?.error ?? 'Failed to get AI task suggestions')
      }
    } catch (e: any) {
      setAiTaskError(e?.message ?? 'Network error')
    } finally {
      setAiTaskLoading(false)
      setActiveAgentId(null)
    }
  }, [aiTaskInput])

  const handleAiReview = useCallback(async (sub: SubmissionItem) => {
    setAiReviewTarget(sub)
    setAiReviewOpen(true)
    setAiReviewLoading(true)
    setAiReviewError('')
    setAiReviewResult(null)
    setActiveAgentId(AGENT_REVIEW)
    try {
      const message = `Please review this submission:\n\nTitle: ${sub.title}\nDescription: ${sub.description}\nSubmitter: ${sub.submitter}\n\nContent:\n${sub.content}`
      const result = await callAIAgent(message, AGENT_REVIEW)
      if (result.success) {
        setAiReviewResult(result?.response?.result ?? {})
      } else {
        setAiReviewError(result?.error ?? 'Failed to get AI review')
      }
    } catch (e: any) {
      setAiReviewError(e?.message ?? 'Network error')
    } finally {
      setAiReviewLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  const handleAiCompose = useCallback(async () => {
    if (!aiComposeInput.trim()) return
    setAiComposeLoading(true)
    setAiComposeError('')
    setAiComposeResult(null)
    setActiveAgentId(AGENT_COMM)
    try {
      const result = await callAIAgent(aiComposeInput, AGENT_COMM)
      if (result.success) {
        setAiComposeResult(result?.response?.result ?? {})
      } else {
        setAiComposeError(result?.error ?? 'Failed to compose message')
      }
    } catch (e: any) {
      setAiComposeError(e?.message ?? 'Network error')
    } finally {
      setAiComposeLoading(false)
      setActiveAgentId(null)
    }
  }, [aiComposeInput])

  const handleSendViaEmail = useCallback(async () => {
    if (!emailRecipient.trim() || !aiComposeResult) return
    setEmailSendStatus('sending')
    setActiveAgentId(AGENT_COMM)
    try {
      const message = `Send an email to ${emailRecipient} with subject "${aiComposeResult?.subject ?? 'No subject'}" and body: ${aiComposeResult?.body ?? ''}`
      const result = await callAIAgent(message, AGENT_COMM)
      if (result.success) {
        setEmailSendStatus('sent')
      } else {
        setEmailSendStatus('error')
      }
    } catch {
      setEmailSendStatus('error')
    } finally {
      setActiveAgentId(null)
    }
  }, [emailRecipient, aiComposeResult])

  const handleSendChat = useCallback(() => {
    if (!chatInput.trim()) return
    const newMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      sender: 'You',
      senderInitials: 'YO',
      senderColor: 'bg-primary',
      content: chatInput,
      timestamp: 'Just now',
      channel: activeChannel,
    }
    setLocalMessages(prev => [...prev, newMsg])
    setChatInput('')
  }, [chatInput, activeChannel])

  const handleApplyAiTask = useCallback(() => {
    if (!aiTaskResult) return
    setNewTask({
      title: aiTaskResult?.task_title ?? '',
      description: aiTaskResult?.task_description ?? '',
      priority: aiTaskResult?.priority ?? 'Medium',
      assignee: aiTaskResult?.suggested_assignee ?? '',
      dueDate: '',
    })
    setAiTaskOpen(false)
    setCreateTaskOpen(true)
  }, [aiTaskResult])

  const handleCreateTask = useCallback(() => {
    if (!newTask.title.trim()) return
    const member = TEAM_MEMBERS.find(m => m.name === newTask.assignee)
    const task: TaskItem = {
      id: `t_${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      priority: (newTask.priority || 'Medium') as TaskItem['priority'],
      assignee: newTask.assignee || 'Unassigned',
      assigneeInitials: member?.initials ?? 'UN',
      assigneeColor: member?.color ?? 'bg-gray-400',
      status: 'todo',
      dueDate: newTask.dueDate || '2026-03-15',
      tags: [],
    }
    setTasks(prev => [...prev, task])
    setNewTask({ title: '', description: '', priority: 'Medium', assignee: '', dueDate: '' })
    setCreateTaskOpen(false)
  }, [newTask])

  const handleSubmitWork = useCallback(() => {
    if (!newSubmission.title.trim()) return
    const sub: SubmissionItem = {
      id: `s_${Date.now()}`,
      title: newSubmission.title,
      description: newSubmission.description,
      submitter: 'You',
      submitterInitials: 'YO',
      submitterColor: 'bg-primary',
      submittedDate: '2026-02-26',
      status: 'Pending Review',
      content: newSubmission.content,
      attachments: 0,
    }
    setSubmissions(prev => [sub, ...prev])
    setNewSubmission({ title: '', description: '', content: '' })
    setSubmitWorkOpen(false)
  }, [newSubmission])

  const handleApproveSubmission = useCallback((id: string) => {
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'Approved' as const } : s))
    setAiReviewOpen(false)
  }, [])

  const handleRevisionSubmission = useCallback((id: string) => {
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: 'Needs Revision' as const } : s))
    setAiReviewOpen(false)
  }, [])

  const toggleInboxRead = useCallback((id: string) => {
    setInboxItems(prev => prev.map(item => item.id === id ? { ...item, read: !item.read } : item))
  }, [])

  // ─── Computed ───
  const unreadCount = useMemo(() => inboxItems.filter(i => !i.read).length, [inboxItems])
  const filteredInbox = useMemo(() => {
    if (inboxFilter === 'all') return inboxItems
    return inboxItems.filter(i => i.type === inboxFilter)
  }, [inboxItems, inboxFilter])
  const filteredTeam = useMemo(() => {
    let members = TEAM_MEMBERS
    if (teamDeptFilter !== 'all') members = members.filter(m => m.department === teamDeptFilter)
    if (teamSearch.trim()) members = members.filter(m => m.name.toLowerCase().includes(teamSearch.toLowerCase()))
    return members
  }, [teamSearch, teamDeptFilter])
  const channelMessages = useMemo(() => localMessages.filter(m => m.channel === activeChannel), [localMessages, activeChannel])
  const tasksByStatus = useMemo(() => ({
    todo: tasks.filter(t => t.status === 'todo'),
    'in-progress': tasks.filter(t => t.status === 'in-progress'),
    review: tasks.filter(t => t.status === 'review'),
    done: tasks.filter(t => t.status === 'done'),
  }), [tasks])
  const statsData = useMemo(() => ({
    tasksAssigned: tasks.filter(t => t.status !== 'done').length,
    tasksCompleted: tasks.filter(t => t.status === 'done').length,
    pendingReviews: submissions.filter(s => s.status === 'Pending Review').length,
    unreadMessages: unreadCount,
  }), [tasks, submissions, unreadCount])

  const NAV_ITEMS: { key: Section; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
    { key: 'tasks', label: 'Task Board', icon: <FiClipboard className="w-5 h-5" /> },
    { key: 'submissions', label: 'Submissions', icon: <FiFileText className="w-5 h-5" /> },
    { key: 'chat', label: 'Chat', icon: <FiMessageSquare className="w-5 h-5" /> },
    { key: 'inbox', label: 'Inbox', icon: <FiInbox className="w-5 h-5" /> },
    { key: 'team', label: 'Team', icon: <FiUsers className="w-5 h-5" /> },
  ]

  // ──────────────────────── RENDER SECTIONS ────────────────────────

  // Dashboard
  function renderDashboard() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground text-sm mt-1">Here is what is happening across your workspace today.</p>
          </div>
          <Badge variant="outline" className="text-sm px-3 py-1 font-medium">{role}</Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Tasks Assigned', value: statsData.tasksAssigned, icon: <FiClipboard className="w-5 h-5" />, accent: 'text-blue-600 bg-blue-50' },
            { label: 'Tasks Completed', value: statsData.tasksCompleted, icon: <FiCheckCircle className="w-5 h-5" />, accent: 'text-emerald-600 bg-emerald-50' },
            { label: 'Pending Reviews', value: statsData.pendingReviews, icon: <FiEye className="w-5 h-5" />, accent: 'text-amber-600 bg-amber-50' },
            { label: 'Unread Messages', value: statsData.unreadMessages, icon: <FiMessageSquare className="w-5 h-5" />, accent: 'text-violet-600 bg-violet-50' },
          ].map((stat) => (
            <div key={stat.label} className={`${GLASS_CARD} p-5`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground font-medium">{stat.label}</span>
                <div className={`p-2 rounded-lg ${stat.accent}`}>{stat.icon}</div>
              </div>
              <p className="text-3xl font-semibold tracking-tight">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* My Tasks */}
          <div className={`${GLASS_CARD} p-5`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-base">My Tasks</h2>
              <Button variant="ghost" size="sm" onClick={() => setActiveSection('tasks')} className="text-xs text-muted-foreground">View all <FiArrowRight className="ml-1 w-3 h-3" /></Button>
            </div>
            <div className="space-y-3">
              {tasks.filter(t => t.status !== 'done').slice(0, 5).map(task => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/50 hover:bg-white/80 transition-colors">
                  <div className={`w-2 h-2 rounded-full ${task.priority === 'Critical' ? 'bg-red-500' : task.priority === 'High' ? 'bg-orange-500' : task.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{task.assignee}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><FiClock className="w-3 h-3" />{task.dueDate}</span>
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-xs ${priorityColor(task.priority)}`}>{task.priority}</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className={`${GLASS_CARD} p-5`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-base">Recent Activity</h2>
              <FiActivity className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="space-y-4">
              {ACTIVITY_FEED.map(act => (
                <div key={act.id} className="flex items-start gap-3">
                  <div className="mt-0.5">{getActivityIcon(act.icon)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm"><span className="font-medium">{act.user}</span> {act.action} <span className="font-medium">{act.target}</span></p>
                    <p className="text-xs text-muted-foreground mt-0.5">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agent Info */}
        <div className={`${GLASS_CARD} p-4`}>
          <div className="flex items-center gap-2 mb-3">
            <FiZap className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold">AI Agents</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { name: 'Task & Assignment Agent', purpose: 'Creates tasks, suggests assignees, breaks down work', id: AGENT_TASK },
              { name: 'Work Review Agent', purpose: 'Reviews submissions, provides scores and feedback', id: AGENT_REVIEW },
              { name: 'Team Communication Agent', purpose: 'Drafts messages, emails, and team updates', id: AGENT_COMM },
            ].map(agent => (
              <div key={agent.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/40">
                <div className={`w-2 h-2 rounded-full ${activeAgentId === agent.id ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{agent.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{agent.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Task Board
  function renderTaskBoard() {
    const columns: { key: TaskItem['status']; label: string; color: string }[] = [
      { key: 'todo', label: 'To Do', color: 'bg-slate-400' },
      { key: 'in-progress', label: 'In Progress', color: 'bg-blue-500' },
      { key: 'review', label: 'Review', color: 'bg-amber-500' },
      { key: 'done', label: 'Done', color: 'bg-emerald-500' },
    ]
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Task Board</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage and track all tasks across your team.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => { setAiTaskInput(''); setAiTaskResult(null); setAiTaskError(''); setAiTaskOpen(true) }} variant="outline" className="gap-2"><FiZap className="w-4 h-4 text-amber-500" />AI Assist</Button>
            <Button onClick={() => { setNewTask({ title: '', description: '', priority: 'Medium', assignee: '', dueDate: '' }); setCreateTaskOpen(true) }} className="gap-2"><FiPlus className="w-4 h-4" />Create Task</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {columns.map(col => (
            <div key={col.key} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <div className={`w-2.5 h-2.5 rounded-full ${col.color}`} />
                <span className="text-sm font-semibold">{col.label}</span>
                <Badge variant="secondary" className="ml-auto text-xs">{tasksByStatus[col.key].length}</Badge>
              </div>
              <ScrollArea className="h-[calc(100vh-220px)]">
                <div className="space-y-3 pr-2">
                  {tasksByStatus[col.key].map(task => (
                    <div key={task.id} className={`${GLASS_CARD} p-4 hover:shadow-lg transition-all cursor-pointer group`}>
                      <div className="flex items-start justify-between mb-2">
                        <Badge variant="outline" className={`text-xs ${priorityColor(task.priority)}`}>{task.priority}</Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"><FiMoreVertical className="w-3 h-3" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {col.key !== 'in-progress' && <DropdownMenuItem onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'in-progress' as const } : t))}>Move to In Progress</DropdownMenuItem>}
                            {col.key !== 'review' && <DropdownMenuItem onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'review' as const } : t))}>Move to Review</DropdownMenuItem>}
                            {col.key !== 'done' && <DropdownMenuItem onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'done' as const } : t))}>Move to Done</DropdownMenuItem>}
                            {col.key !== 'todo' && <DropdownMenuItem onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'todo' as const } : t))}>Move to To Do</DropdownMenuItem>}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => setTasks(prev => prev.filter(t => t.id !== task.id))}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <h3 className="text-sm font-semibold mb-1">{task.title}</h3>
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{task.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6"><AvatarFallback className={`${task.assigneeColor} text-white text-xs`}>{task.assigneeInitials}</AvatarFallback></Avatar>
                          <span className="text-xs text-muted-foreground">{task.assignee?.split(' ')[0]}</span>
                        </div>
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><FiCalendar className="w-3 h-3" />{task.dueDate?.slice(5)}</span>
                      </div>
                      {Array.isArray(task.tags) && task.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {task.tags.map(tag => <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">{tag}</Badge>)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          ))}
        </div>

        {/* Create Task Dialog */}
        <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
              <DialogDescription>Add a new task to the board.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div><Label>Title</Label><Input value={newTask.title} onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))} placeholder="Task title" /></div>
              <div><Label>Description</Label><Textarea value={newTask.description} onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))} placeholder="Task description" rows={3} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Priority</Label>
                  <Select value={newTask.priority} onValueChange={(v) => setNewTask(prev => ({ ...prev, priority: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Assignee</Label>
                  <Select value={newTask.assignee} onValueChange={(v) => setNewTask(prev => ({ ...prev, assignee: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select assignee" /></SelectTrigger>
                    <SelectContent>
                      {TEAM_MEMBERS.map(m => <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Due Date</Label><Input type="date" value={newTask.dueDate} onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateTaskOpen(false)}>Cancel</Button>
              <Button onClick={handleCreateTask} disabled={!newTask.title.trim()}>Create Task</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* AI Task Assist Dialog */}
        <Dialog open={aiTaskOpen} onOpenChange={setAiTaskOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><FiZap className="w-5 h-5 text-amber-500" />AI Task Assistant</DialogTitle>
              <DialogDescription>Describe the project or task context and the AI will generate a structured task with assignee suggestions.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Context</Label>
                <Textarea value={aiTaskInput} onChange={(e) => setAiTaskInput(e.target.value)} placeholder="Describe the task or project context, team members and their current workload, any deadlines or constraints..." rows={4} />
              </div>
              <Button onClick={handleAiTask} disabled={aiTaskLoading || !aiTaskInput.trim()} className="w-full gap-2">
                {aiTaskLoading ? <><FiLoader className="w-4 h-4 animate-spin" />Generating...</> : <><FiZap className="w-4 h-4" />Generate Task</>}
              </Button>
              {aiTaskError && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 shrink-0" />{aiTaskError}</div>}
              {aiTaskResult && (
                <div className="space-y-4 border-t pt-4">
                  <div className={`${GLASS_CARD} p-4 space-y-3`}>
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold">{aiTaskResult?.task_title ?? 'Untitled Task'}</h3>
                      <Badge variant="outline" className={priorityColor(aiTaskResult?.priority ?? '')}>{aiTaskResult?.priority ?? 'Medium'}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{aiTaskResult?.task_description ?? ''}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className={`${GLASS_CARD} p-4`}>
                      <div className="flex items-center gap-2 mb-2"><FiUser className="w-4 h-4 text-blue-500" /><span className="text-sm font-semibold">Suggested Assignee</span></div>
                      <p className="text-sm font-medium">{aiTaskResult?.suggested_assignee ?? 'Not specified'}</p>
                      <p className="text-xs text-muted-foreground mt-1">{aiTaskResult?.assignee_reasoning ?? ''}</p>
                    </div>
                    <div className={`${GLASS_CARD} p-4`}>
                      <div className="flex items-center gap-2 mb-2"><FiClock className="w-4 h-4 text-amber-500" /><span className="text-sm font-semibold">Duration & Priority</span></div>
                      <p className="text-sm">{aiTaskResult?.estimated_duration ?? 'TBD'}</p>
                      <p className="text-xs text-muted-foreground mt-1">{aiTaskResult?.priority_reasoning ?? ''}</p>
                    </div>
                  </div>
                  {Array.isArray(aiTaskResult?.subtasks) && aiTaskResult.subtasks.length > 0 && (
                    <div className={`${GLASS_CARD} p-4`}>
                      <h4 className="text-sm font-semibold mb-3 flex items-center gap-2"><FiList className="w-4 h-4" />Subtasks</h4>
                      <div className="space-y-2">
                        {aiTaskResult.subtasks.map((st: any, i: number) => (
                          <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-white/40">
                            <div className="w-5 h-5 rounded border-2 border-muted-foreground/30 flex items-center justify-center mt-0.5 shrink-0">
                              <span className="text-xs text-muted-foreground">{i + 1}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{st?.title ?? ''}</p>
                              <p className="text-xs text-muted-foreground">{st?.description ?? ''}</p>
                            </div>
                            {st?.estimated_hours && <Badge variant="secondary" className="text-xs shrink-0">{st.estimated_hours}h</Badge>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {Array.isArray(aiTaskResult?.tags) && aiTaskResult.tags.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <FiTag className="w-4 h-4 text-muted-foreground" />
                      {aiTaskResult.tags.map((tag: string, i: number) => <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>)}
                    </div>
                  )}
                  {aiTaskResult?.notification_message && (
                    <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm">
                      <div className="flex items-center gap-2 mb-1 text-blue-700 font-semibold"><FiBell className="w-4 h-4" />Slack Notification Preview</div>
                      <p className="text-blue-600 text-xs">{aiTaskResult.notification_message}</p>
                    </div>
                  )}
                  <Button onClick={handleApplyAiTask} className="w-full gap-2"><FiCheck className="w-4 h-4" />Apply to Task Form</Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // Submissions
  function renderSubmissions() {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Submissions</h1>
            <p className="text-muted-foreground text-sm mt-1">Review and manage submitted work items.</p>
          </div>
          {(role === 'Employee' || role === 'Intern') && (
            <Button onClick={() => { setNewSubmission({ title: '', description: '', content: '' }); setSubmitWorkOpen(true) }} className="gap-2"><FiUpload className="w-4 h-4" />Submit Work</Button>
          )}
        </div>
        <div className="space-y-3">
          {submissions.map(sub => (
            <div key={sub.id} className={`${GLASS_CARD} overflow-hidden`}>
              <div className="p-4 cursor-pointer hover:bg-white/10 transition-colors" onClick={() => setExpandedSubmission(expandedSubmission === sub.id ? null : sub.id)}>
                <div className="flex items-center gap-4">
                  <Avatar className="w-9 h-9"><AvatarFallback className={`${sub.submitterColor} text-white text-xs`}>{sub.submitterInitials}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold">{sub.title}</h3>
                      <Badge variant="outline" className={`text-xs ${statusColor(sub.status)}`}>{sub.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{sub.submitter} &middot; {sub.submittedDate}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {sub.attachments > 0 && <span className="text-xs text-muted-foreground flex items-center gap-1"><FiPaperclip className="w-3 h-3" />{sub.attachments}</span>}
                    {role === 'Manager' && sub.status === 'Pending Review' && (
                      <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={(e) => { e.stopPropagation(); handleAiReview(sub) }}>
                        <FiZap className="w-3 h-3 text-amber-500" />AI Review
                      </Button>
                    )}
                    {expandedSubmission === sub.id ? <FiChevronDown className="w-4 h-4 text-muted-foreground" /> : <FiChevronRight className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </div>
              </div>
              {expandedSubmission === sub.id && (
                <div className="px-4 pb-4 border-t border-white/10">
                  <div className="pt-3 space-y-3">
                    <p className="text-sm text-muted-foreground">{sub.description}</p>
                    <div className="p-3 rounded-lg bg-white/30">
                      <h4 className="text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-wider">Content</h4>
                      <div className="text-sm">{renderMarkdown(sub.content)}</div>
                    </div>
                    {role === 'Manager' && sub.status === 'Pending Review' && (
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" className="gap-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => handleApproveSubmission(sub.id)}><FiThumbsUp className="w-3 h-3" />Approve</Button>
                        <Button size="sm" variant="outline" className="gap-1 text-amber-600 border-amber-200" onClick={() => handleRevisionSubmission(sub.id)}><FiRefreshCw className="w-3 h-3" />Request Revision</Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Submit Work Dialog */}
        <Dialog open={submitWorkOpen} onOpenChange={setSubmitWorkOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Submit Work</DialogTitle>
              <DialogDescription>Submit your work for review.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div><Label>Title</Label><Input value={newSubmission.title} onChange={(e) => setNewSubmission(prev => ({ ...prev, title: e.target.value }))} placeholder="Submission title" /></div>
              <div><Label>Description</Label><Input value={newSubmission.description} onChange={(e) => setNewSubmission(prev => ({ ...prev, description: e.target.value }))} placeholder="Brief description" /></div>
              <div><Label>Content</Label><Textarea value={newSubmission.content} onChange={(e) => setNewSubmission(prev => ({ ...prev, content: e.target.value }))} placeholder="Enter your work content..." rows={6} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSubmitWorkOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmitWork} disabled={!newSubmission.title.trim()}>Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* AI Review Dialog */}
        <Dialog open={aiReviewOpen} onOpenChange={setAiReviewOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><FiZap className="w-5 h-5 text-amber-500" />AI Work Review</DialogTitle>
              <DialogDescription>AI-powered review of: {aiReviewTarget?.title ?? ''}</DialogDescription>
            </DialogHeader>
            {aiReviewLoading && (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <FiLoader className="w-8 h-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Analyzing submission...</p>
              </div>
            )}
            {aiReviewError && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 shrink-0" />{aiReviewError}</div>}
            {aiReviewResult && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`px-4 py-2 rounded-lg border text-center ${scoreColor(parseFloat(aiReviewResult?.overall_score ?? '0'))}`}>
                    <p className="text-2xl font-bold">{aiReviewResult?.overall_score ?? '-'}</p>
                    <p className="text-xs">Score</p>
                  </div>
                  <div className="flex-1">
                    <Badge variant="outline" className={`text-sm mb-1 ${(aiReviewResult?.recommendation ?? '').toLowerCase().includes('approve') ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : (aiReviewResult?.recommendation ?? '').toLowerCase().includes('revision') ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
                      {aiReviewResult?.recommendation ?? 'Pending'}
                    </Badge>
                    <p className="text-sm mt-1">{aiReviewResult?.summary ?? ''}</p>
                  </div>
                </div>
                {Array.isArray(aiReviewResult?.strengths) && aiReviewResult.strengths.length > 0 && (
                  <div className={`${GLASS_CARD} p-4`}>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-emerald-700"><FiCheckCircle className="w-4 h-4" />Strengths</h4>
                    <ul className="space-y-1.5">
                      {aiReviewResult.strengths.map((s: string, i: number) => (
                        <li key={i} className="text-sm flex items-start gap-2"><FiCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {Array.isArray(aiReviewResult?.improvements) && aiReviewResult.improvements.length > 0 && (
                  <div className={`${GLASS_CARD} p-4`}>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2 text-amber-700"><FiArrowUp className="w-4 h-4" />Areas for Improvement</h4>
                    <div className="space-y-2">
                      {aiReviewResult.improvements.map((imp: any, i: number) => (
                        <div key={i} className="p-2 rounded-lg bg-white/40">
                          <p className="text-sm font-medium">{imp?.area ?? ''}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{imp?.suggestion ?? ''}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {aiReviewResult?.completeness_assessment && (
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                    <h4 className="text-xs font-semibold text-blue-700 mb-1">Completeness Assessment</h4>
                    <p className="text-sm text-blue-600">{aiReviewResult.completeness_assessment}</p>
                  </div>
                )}
                {aiReviewResult?.quality_notes && (
                  <div className="p-3 rounded-lg bg-violet-50 border border-violet-200">
                    <h4 className="text-xs font-semibold text-violet-700 mb-1">Quality Notes</h4>
                    <p className="text-sm text-violet-600">{aiReviewResult.quality_notes}</p>
                  </div>
                )}
                {aiReviewResult?.feedback_for_submitter && (
                  <div className={`${GLASS_CARD} p-4`}>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><FiMessageCircle className="w-4 h-4" />Feedback for Submitter</h4>
                    <div className="text-sm">{renderMarkdown(aiReviewResult.feedback_for_submitter)}</div>
                  </div>
                )}
                {aiReviewTarget && (
                  <div className="flex gap-2 pt-2">
                    <Button className="gap-1 bg-emerald-600 hover:bg-emerald-700 flex-1" onClick={() => handleApproveSubmission(aiReviewTarget.id)}><FiThumbsUp className="w-4 h-4" />Approve</Button>
                    <Button variant="outline" className="gap-1 text-amber-600 border-amber-200 flex-1" onClick={() => handleRevisionSubmission(aiReviewTarget.id)}><FiRefreshCw className="w-4 h-4" />Request Revision</Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // Chat
  function renderChat() {
    return (
      <div className="flex h-[calc(100vh-120px)] gap-4">
        {/* Channel list */}
        <div className={`${GLASS_CARD} w-64 shrink-0 flex flex-col`}>
          <div className="p-4 border-b border-white/10">
            <h2 className="font-semibold text-sm">Channels</h2>
          </div>
          <ScrollArea className="flex-1 p-2">
            <div className="space-y-1">
              {CHAT_CHANNELS.map(ch => (
                <button key={ch} onClick={() => setActiveChannel(ch)} className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${activeChannel === ch ? 'bg-primary text-primary-foreground' : 'hover:bg-white/40 text-foreground'}`}>
                  <FiHash className="w-4 h-4 shrink-0" />{ch}
                </button>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="px-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">Direct Messages</p>
              <div className="space-y-1">
                {DM_CONTACTS.map(dm => (
                  <button key={dm.name} className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-white/40 transition-colors">
                    <Avatar className="w-6 h-6"><AvatarFallback className={`${dm.color} text-white text-xs`}>{dm.initials}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{dm.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{dm.lastMessage}</p>
                    </div>
                    {dm.unread > 0 && <Badge className="bg-primary text-primary-foreground text-xs h-5 w-5 p-0 flex items-center justify-center rounded-full">{dm.unread}</Badge>}
                  </button>
                ))}
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Messages */}
        <div className={`${GLASS_CARD} flex-1 flex flex-col`}>
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiHash className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-semibold text-sm">{activeChannel}</h2>
            </div>
            <Button onClick={() => { setAiComposeInput(''); setAiComposeResult(null); setAiComposeError(''); setEmailSendStatus(''); setAiComposeOpen(true) }} variant="outline" size="sm" className="gap-1 text-xs">
              <FiZap className="w-3 h-3 text-amber-500" />AI Compose
            </Button>
          </div>
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {channelMessages.map(msg => (
                <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'You' ? 'flex-row-reverse' : ''}`}>
                  <Avatar className="w-8 h-8 shrink-0"><AvatarFallback className={`${msg.senderColor} text-white text-xs`}>{msg.senderInitials}</AvatarFallback></Avatar>
                  <div className={`max-w-[70%] ${msg.sender === 'You' ? 'text-right' : ''}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold">{msg.sender}</span>
                      <span className="text-xs text-muted-foreground">{msg.timestamp}</span>
                    </div>
                    <div className={`p-3 rounded-xl text-sm ${msg.sender === 'You' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-white/50 rounded-tl-sm'}`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={`Message #${activeChannel}`} className="flex-1 bg-white/50" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat() } }} />
              <Button size="sm" onClick={handleSendChat} disabled={!chatInput.trim()}><FiSend className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>

        {/* AI Compose Dialog */}
        <Dialog open={aiComposeOpen} onOpenChange={setAiComposeOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><FiZap className="w-5 h-5 text-amber-500" />AI Message Composer</DialogTitle>
              <DialogDescription>Describe what you want to communicate and the AI will draft a polished message.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>What do you want to communicate?</Label>
                <Textarea value={aiComposeInput} onChange={(e) => setAiComposeInput(e.target.value)} placeholder="e.g., Send a sprint update to the engineering team summarizing this week's progress, blockers, and next steps..." rows={3} />
              </div>
              <Button onClick={handleAiCompose} disabled={aiComposeLoading || !aiComposeInput.trim()} className="w-full gap-2">
                {aiComposeLoading ? <><FiLoader className="w-4 h-4 animate-spin" />Composing...</> : <><FiZap className="w-4 h-4" />Compose Message</>}
              </Button>
              {aiComposeError && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"><FiAlertCircle className="w-4 h-4 shrink-0" />{aiComposeError}</div>}
              {aiComposeResult && (
                <div className="space-y-4 border-t pt-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    {aiComposeResult?.message_type && <Badge variant="outline" className="text-xs">{aiComposeResult.message_type}</Badge>}
                    {aiComposeResult?.tone && <Badge variant="secondary" className="text-xs">{aiComposeResult.tone}</Badge>}
                    {aiComposeResult?.send_ready && <Badge className={`text-xs ${aiComposeResult.send_ready?.toLowerCase() === 'yes' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>{aiComposeResult.send_ready?.toLowerCase() === 'yes' ? 'Ready to send' : 'Needs review'}</Badge>}
                  </div>
                  {aiComposeResult?.subject && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Subject</Label>
                      <p className="text-sm font-medium">{aiComposeResult.subject}</p>
                    </div>
                  )}
                  <div className={`${GLASS_CARD} p-4`}>
                    <Label className="text-xs text-muted-foreground mb-2 block">Message Body</Label>
                    <div className="text-sm">{renderMarkdown(aiComposeResult?.body ?? '')}</div>
                  </div>
                  {aiComposeResult?.suggested_recipients && (
                    <div className="flex items-center gap-2 text-sm"><FiUsers className="w-4 h-4 text-muted-foreground" /><span className="text-muted-foreground">Recipients:</span><span>{aiComposeResult.suggested_recipients}</span></div>
                  )}
                  {Array.isArray(aiComposeResult?.key_points) && aiComposeResult.key_points.length > 0 && (
                    <div className={`${GLASS_CARD} p-4`}>
                      <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><FiTarget className="w-4 h-4" />Key Points</h4>
                      <ul className="space-y-1">
                        {aiComposeResult.key_points.map((kp: string, i: number) => <li key={i} className="text-sm flex items-start gap-2"><FiCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />{kp}</li>)}
                      </ul>
                    </div>
                  )}
                  {Array.isArray(aiComposeResult?.action_items) && aiComposeResult.action_items.length > 0 && (
                    <div className={`${GLASS_CARD} p-4`}>
                      <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><FiFlag className="w-4 h-4" />Action Items</h4>
                      <ul className="space-y-1">
                        {aiComposeResult.action_items.map((ai: string, i: number) => <li key={i} className="text-sm flex items-start gap-2"><FiArrowRight className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />{ai}</li>)}
                      </ul>
                    </div>
                  )}
                  <div className="flex gap-2 flex-wrap">
                    <Button className="gap-2 flex-1" onClick={() => { setChatInput(aiComposeResult?.body ?? ''); setAiComposeOpen(false) }}><FiMessageSquare className="w-4 h-4" />Use in Chat</Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="gap-2 flex-1"><FiMail className="w-4 h-4" />Send via Email</Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Send via Email</DialogTitle>
                          <DialogDescription>Enter the recipient email address to send this message via Gmail.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3">
                          <div><Label>Recipient Email</Label><Input type="email" value={emailRecipient} onChange={(e) => setEmailRecipient(e.target.value)} placeholder="recipient@example.com" /></div>
                          <Button onClick={handleSendViaEmail} disabled={!emailRecipient.trim() || emailSendStatus === 'sending'} className="w-full gap-2">
                            {emailSendStatus === 'sending' ? <><FiLoader className="w-4 h-4 animate-spin" />Sending...</> : <><FiSend className="w-4 h-4" />Send Email</>}
                          </Button>
                          {emailSendStatus === 'sent' && <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm text-center">Email sent successfully!</div>}
                          {emailSendStatus === 'error' && <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm text-center">Failed to send email. Please try again.</div>}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // Inbox
  function renderInbox() {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Inbox</h1>
            <p className="text-muted-foreground text-sm mt-1">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <Tabs value={inboxFilter} onValueChange={setInboxFilter}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="mention">Mentions</TabsTrigger>
            <TabsTrigger value="task">Tasks</TabsTrigger>
            <TabsTrigger value="announcement">Announcements</TabsTrigger>
          </TabsList>
          <TabsContent value={inboxFilter} className="mt-4">
            <div className="space-y-2">
              {filteredInbox.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-sm">No items in this category.</div>
              )}
              {filteredInbox.map(item => (
                <div key={item.id} className={`${GLASS_CARD} p-4 flex items-start gap-3 cursor-pointer hover:shadow-lg transition-all ${!item.read ? 'border-l-2 border-l-primary' : ''}`} onClick={() => toggleInboxRead(item.id)}>
                  <div className="mt-0.5">{getInboxIcon(item.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className={`text-sm ${!item.read ? 'font-semibold' : 'font-medium text-muted-foreground'}`}>{item.title}</h3>
                      {!item.read && <div className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{item.preview}</p>
                    <p className="text-xs text-muted-foreground mt-1">From {item.from} &middot; {item.timestamp}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs text-muted-foreground shrink-0" onClick={(e) => { e.stopPropagation(); toggleInboxRead(item.id) }}>
                    {item.read ? 'Mark unread' : 'Mark read'}
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // Team Directory
  function renderTeam() {
    const departments = ['all', ...Array.from(new Set(TEAM_MEMBERS.map(m => m.department)))]
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Team Directory</h1>
          <p className="text-muted-foreground text-sm mt-1">{TEAM_MEMBERS.length} team members</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={teamSearch} onChange={(e) => setTeamSearch(e.target.value)} placeholder="Search team members..." className="pl-9 bg-white/50" />
          </div>
          <Select value={teamDeptFilter} onValueChange={setTeamDeptFilter}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              {departments.map(d => <SelectItem key={d} value={d}>{d === 'all' ? 'All Departments' : d}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTeam.map(member => (
            <div key={member.id} className={`${GLASS_CARD} p-5 text-center hover:shadow-lg transition-all`}>
              <div className="relative inline-block mb-3">
                <Avatar className="w-16 h-16 mx-auto"><AvatarFallback className={`${member.color} text-white text-lg`}>{member.initials}</AvatarFallback></Avatar>
                <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${getStatusDot(member.status)}`} />
              </div>
              <h3 className="text-sm font-semibold">{member.name}</h3>
              <p className="text-xs text-muted-foreground">{member.role}</p>
              <Badge variant="secondary" className="text-xs mt-1">{member.department}</Badge>
              <Separator className="my-3" />
              <div className="flex items-center justify-around text-center">
                <div>
                  <p className="text-lg font-semibold">{member.tasksAssigned}</p>
                  <p className="text-xs text-muted-foreground">Tasks</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">{member.completionRate}%</p>
                  <p className="text-xs text-muted-foreground">Completion</p>
                </div>
              </div>
              <Progress value={member.completionRate} className="mt-3 h-1.5" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ──────────────────────── MAIN LAYOUT ────────────────────────
  const currentSectionRenderer: Record<Section, () => React.ReactNode> = {
    dashboard: renderDashboard,
    tasks: renderTaskBoard,
    submissions: renderSubmissions,
    chat: renderChat,
    inbox: renderInbox,
    team: renderTeam,
  }

  return (
    <ErrorBoundary>
      <TooltipProvider>
        <div className="min-h-screen font-sans" style={{ background: 'linear-gradient(135deg, hsl(210 20% 97%) 0%, hsl(220 25% 95%) 35%, hsl(200 20% 96%) 70%, hsl(230 15% 97%) 100%)', letterSpacing: '-0.01em', lineHeight: '1.55' }}>
          <div className="flex h-screen overflow-hidden">
            {/* Sidebar */}
            <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} shrink-0 h-full flex flex-col transition-all duration-300 border-r border-border/50 bg-white/60 backdrop-blur-lg`}>
              {/* Logo */}
              <div className={`h-16 flex items-center ${sidebarOpen ? 'px-5' : 'px-3 justify-center'} border-b border-border/30`}>
                {sidebarOpen ? (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center"><FiLayers className="w-4 h-4 text-primary-foreground" /></div>
                    <span className="font-semibold text-base tracking-tight">WorkHub</span>
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center"><FiLayers className="w-4 h-4 text-primary-foreground" /></div>
                )}
              </div>

              {/* Nav */}
              <ScrollArea className="flex-1 py-3">
                <nav className={`space-y-1 ${sidebarOpen ? 'px-3' : 'px-2'}`}>
                  {NAV_ITEMS.map(item => (
                    <Tooltip key={item.key} delayDuration={0}>
                      <TooltipTrigger asChild>
                        <button onClick={() => setActiveSection(item.key)} className={`w-full flex items-center gap-3 rounded-lg transition-all duration-200 ${sidebarOpen ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center'} ${activeSection === item.key ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-white/60 hover:text-foreground'}`}>
                          {item.icon}
                          {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                          {sidebarOpen && item.key === 'inbox' && unreadCount > 0 && (
                            <Badge className="ml-auto bg-destructive text-destructive-foreground text-xs h-5 min-w-[20px] flex items-center justify-center rounded-full px-1.5">{unreadCount}</Badge>
                          )}
                        </button>
                      </TooltipTrigger>
                      {!sidebarOpen && <TooltipContent side="right"><p>{item.label}</p></TooltipContent>}
                    </Tooltip>
                  ))}
                </nav>
              </ScrollArea>

              {/* Bottom */}
              <div className={`border-t border-border/30 p-3 ${sidebarOpen ? '' : 'flex flex-col items-center'}`}>
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:bg-white/60 hover:text-foreground transition-colors ${!sidebarOpen ? 'justify-center px-0' : ''}`}>
                  {sidebarOpen ? <FiChevronLeft className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
                  {sidebarOpen && <span className="text-xs">Collapse</span>}
                </button>
                {sidebarOpen && (
                  <div className="flex items-center gap-2 px-3 py-2 mt-1">
                    <Avatar className="w-8 h-8"><AvatarFallback className="bg-primary text-primary-foreground text-xs">YO</AvatarFallback></Avatar>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">You</p>
                      <p className="text-xs text-muted-foreground">{role}</p>
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* Main area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Top Header */}
              <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-border/30 bg-white/40 backdrop-blur-md">
                <div className="relative w-72">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search workspace..." className="pl-9 bg-white/50 border-border/50 h-9 text-sm" />
                </div>
                <div className="flex items-center gap-4">
                  {/* Sample Data Toggle */}
                  <div className="flex items-center gap-2">
                    <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                    <Switch id="sample-toggle" checked={sampleData} onCheckedChange={setSampleData} />
                  </div>
                  <Separator orientation="vertical" className="h-6" />
                  {/* Notifications */}
                  <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                      <button onClick={() => setActiveSection('inbox')} className="relative p-2 rounded-lg hover:bg-white/60 transition-colors">
                        <FiBell className="w-5 h-5 text-muted-foreground" />
                        {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">{unreadCount}</span>}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent><p>Notifications</p></TooltipContent>
                  </Tooltip>
                  {/* Role Selector */}
                  <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                    <SelectTrigger className="w-36 h-9 text-sm bg-white/50">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${role === 'Manager' ? 'bg-blue-500' : role === 'Employee' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="Employee">Employee</SelectItem>
                      <SelectItem value="Intern">Intern</SelectItem>
                    </SelectContent>
                  </Select>
                  {/* User Avatar */}
                  <Avatar className="w-8 h-8 cursor-pointer"><AvatarFallback className="bg-primary text-primary-foreground text-xs">YO</AvatarFallback></Avatar>
                </div>
              </header>

              {/* Content */}
              <main className="flex-1 overflow-y-auto p-6">
                {currentSectionRenderer[activeSection]()}
              </main>
            </div>
          </div>
        </div>
      </TooltipProvider>
    </ErrorBoundary>
  )
}
