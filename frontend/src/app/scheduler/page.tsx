'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { formatRelativeTime, scheduleToHuman } from '@/lib/utils';
import type { ScheduledJob, JobExecution, Schedule, JobConfig } from '@/types';
import {
  Clock,
  Play,
  Pause,
  Trash2,
  Plus,
  Calendar,
  CheckCircle,
  XCircle,
  RefreshCw,
  Edit3,
  Zap
} from 'lucide-react';

export default function SchedulerPage() {
  const [jobs, setJobs] = useState<ScheduledJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<ScheduledJob | null>(null);
  const [executions, setExecutions] = useState<JobExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [running, setRunning] = useState(false);

  // Form state for new job
  const [newJob, setNewJob] = useState({
    name: '',
    scheduleType: 'cron' as 'cron' | 'interval' | 'once',
    expression: '0 * * * *',  // for cron
    milliseconds: 3600000,     // for interval (1 hour default)
    at: '',                    // for once
    jobType: 'task' as 'task' | 'workflow' | 'webhook' | 'command',
    task: ''
  });

  // Form state for editing job
  const [editJob, setEditJob] = useState({
    name: '',
    scheduleType: 'cron' as 'cron' | 'interval' | 'once',
    expression: '0 * * * *',
    milliseconds: 3600000,
    at: '',
    task: ''
  });

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      loadExecutions(selectedJob.id);
    }
  }, [selectedJob]);

  async function loadJobs() {
    setLoading(true);
    try {
      const result = await api.listJobs();
      setJobs(result);
      if (result.length > 0 && !selectedJob) {
        setSelectedJob(result[0]);
      }
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadExecutions(jobId: string) {
    try {
      const result = await api.getJobExecutions(jobId, 10);
      setExecutions(result);
    } catch (error) {
      console.error('Failed to load executions:', error);
    }
  }

  async function handleToggle(job: ScheduledJob) {
    try {
      const updated = await api.toggleJob(job.id, !job.enabled);
      setJobs(jobs.map((j) => (j.id === job.id ? updated : j)));
      if (selectedJob?.id === job.id) {
        setSelectedJob(updated);
      }
    } catch (error) {
      console.error('Toggle failed:', error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this job?')) return;

    try {
      await api.deleteJob(id);
      setJobs(jobs.filter((j) => j.id !== id));
      if (selectedJob?.id === id) {
        setSelectedJob(null);
      }
    } catch (error) {
      console.error('Delete failed:', error);
    }
  }

  async function handleCreate() {
    try {
      // Build schedule object based on type
      let schedule: Schedule;
      if (newJob.scheduleType === 'cron') {
        schedule = { type: 'cron', expression: newJob.expression };
      } else if (newJob.scheduleType === 'interval') {
        schedule = { type: 'interval', milliseconds: newJob.milliseconds };
      } else {
        schedule = { type: 'once', at: newJob.at || new Date().toISOString() };
      }

      // Build config object (currently only task type supported in UI)
      const config: JobConfig = {
        type: 'task',
        message: newJob.task,
      };

      const job = await api.createJob({
        name: newJob.name,
        schedule,
        config,
      });
      setJobs([...jobs, job]);
      setShowCreate(false);
      setNewJob({
        name: '',
        scheduleType: 'cron',
        expression: '0 * * * *',
        milliseconds: 3600000,
        at: '',
        jobType: 'task',
        task: ''
      });
    } catch (error) {
      console.error('Create failed:', error);
    }
  }

  function openEditModal(job: ScheduledJob) {
    // Populate edit form with current job data
    const scheduleType = job.schedule.type;
    setEditJob({
      name: job.name,
      scheduleType,
      expression: scheduleType === 'cron' ? (job.schedule as { expression: string }).expression : '0 * * * *',
      milliseconds: scheduleType === 'interval' ? (job.schedule as { milliseconds: number }).milliseconds : 3600000,
      at: scheduleType === 'once' ? (job.schedule as { at: string }).at : '',
      task: (job.config as { message?: string })?.message || ''
    });
    setShowEdit(true);
  }

  async function handleEdit() {
    if (!selectedJob) return;

    try {
      // Build schedule object based on type
      let schedule: Schedule;
      if (editJob.scheduleType === 'cron') {
        schedule = { type: 'cron', expression: editJob.expression };
      } else if (editJob.scheduleType === 'interval') {
        schedule = { type: 'interval', milliseconds: editJob.milliseconds };
      } else {
        schedule = { type: 'once', at: editJob.at || new Date().toISOString() };
      }

      const config: JobConfig = {
        type: 'task',
        message: editJob.task,
      };

      const updated = await api.updateJob(selectedJob.id, {
        name: editJob.name,
        schedule,
        config,
      });

      setJobs(jobs.map((j) => (j.id === selectedJob.id ? updated : j)));
      setSelectedJob(updated);
      setShowEdit(false);
    } catch (error) {
      console.error('Edit failed:', error);
    }
  }

  async function handleRunNow() {
    if (!selectedJob) return;

    setRunning(true);
    try {
      const execution = await api.runJob(selectedJob.id);
      // Reload executions to show the new one
      await loadExecutions(selectedJob.id);
      // Update job run count
      await loadJobs();
    } catch (error) {
      console.error('Run failed:', error);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Header title="Scheduler" subtitle="Manage scheduled jobs and automation" />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-dark-900 dark:text-white">
                  Scheduled Jobs
                </h3>
                <Button size="sm" onClick={() => setShowCreate(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  New
                </Button>
              </div>

              {loading ? (
                <div className="text-center py-8 text-dark-500">Loading...</div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-8 text-dark-500">
                  No scheduled jobs
                </div>
              ) : (
                <div className="space-y-2">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedJob?.id === job.id
                          ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
                          : 'hover:bg-dark-50 dark:hover:bg-dark-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-dark-400" />
                          <span className="font-medium text-dark-900 dark:text-white">
                            {job.name}
                          </span>
                        </div>
                        <Badge variant={job.enabled ? 'success' : 'default'}>
                          {job.enabled ? 'Active' : 'Paused'}
                        </Badge>
                      </div>
                      <p className="text-xs text-dark-500 mt-1">
                        {scheduleToHuman(job.schedule)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Job Details */}
          <div className="lg:col-span-2 space-y-4">
            {selectedJob ? (
              <>
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
                        {selectedJob.name}
                      </h3>
                      <p className="text-sm text-dark-500">
                        {selectedJob.description || 'No description'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleRunNow}
                        disabled={running}
                      >
                        {running ? (
                          <>
                            <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                            Running...
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 mr-1" />
                            Run Now
                          </>
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openEditModal(selectedJob)}
                      >
                        <Edit3 className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggle(selectedJob)}
                      >
                        {selectedJob.enabled ? (
                          <>
                            <Pause className="w-4 h-4 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 mr-1" />
                            Enable
                          </>
                        )}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(selectedJob.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-dark-500 mb-1">Schedule</p>
                      <p className="text-sm font-medium text-dark-900 dark:text-white">
                        {scheduleToHuman(selectedJob.schedule)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-500 mb-1">Type</p>
                      <p className="text-sm font-medium text-dark-900 dark:text-white capitalize">
                        {selectedJob.config?.type || selectedJob.jobType || 'task'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-500 mb-1">Run Count</p>
                      <p className="text-sm font-medium text-dark-900 dark:text-white">
                        {selectedJob.runCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-500 mb-1">Next Run</p>
                      <p className="text-sm font-medium text-dark-900 dark:text-white">
                        {selectedJob.nextRun
                          ? formatRelativeTime(selectedJob.nextRun)
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Execution History */}
                <Card>
                  <CardHeader
                    title="Execution History"
                    subtitle="Recent job executions"
                    action={
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => loadExecutions(selectedJob.id)}
                      >
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                    }
                  />

                  {executions.length === 0 ? (
                    <div className="text-center py-8 text-dark-500">
                      No executions yet
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {executions.map((exec) => (
                        <div
                          key={exec.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50"
                        >
                          <div className="flex items-center gap-3">
                            {exec.status === 'completed' ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : exec.status === 'failed' ? (
                              <XCircle className="w-4 h-4 text-red-500" />
                            ) : (
                              <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                            )}
                            <div>
                              <p className="text-sm font-medium text-dark-900 dark:text-white">
                                {formatRelativeTime(exec.scheduledAt)}
                              </p>
                              {exec.error && (
                                <p className="text-xs text-red-500">{exec.error}</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge
                              variant={
                                exec.status === 'completed'
                                  ? 'success'
                                  : exec.status === 'failed'
                                  ? 'error'
                                  : 'info'
                              }
                            >
                              {exec.status}
                            </Badge>
                            {exec.duration && (
                              <p className="text-xs text-dark-500 mt-1">
                                {exec.duration}ms
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </>
            ) : (
              <Card>
                <div className="text-center py-12 text-dark-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Select a job to view details</p>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Create Job Modal */}
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <Card className="w-full max-w-md">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-4">
                Create Scheduled Job
              </h3>

              <div className="space-y-4">
                <Input
                  label="Job Name"
                  value={newJob.name}
                  onChange={(e) => setNewJob({ ...newJob, name: e.target.value })}
                  placeholder="Daily backup"
                />

                <div>
                  <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                    Schedule Type
                  </label>
                  <select
                    value={newJob.scheduleType}
                    onChange={(e) => setNewJob({ ...newJob, scheduleType: e.target.value as 'cron' | 'interval' | 'once' })}
                    className="w-full rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-4 py-2 text-dark-900 dark:text-white"
                  >
                    <option value="cron">Cron</option>
                    <option value="interval">Interval</option>
                    <option value="once">Once</option>
                  </select>
                </div>

                {newJob.scheduleType === 'cron' && (
                  <Input
                    label="Cron Expression"
                    value={newJob.expression}
                    onChange={(e) => setNewJob({ ...newJob, expression: e.target.value })}
                    placeholder="0 * * * * (every hour)"
                  />
                )}

                {newJob.scheduleType === 'interval' && (
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                      Interval (minutes)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={Math.round(newJob.milliseconds / 60000)}
                      onChange={(e) => setNewJob({ ...newJob, milliseconds: parseInt(e.target.value) * 60000 || 60000 })}
                      className="w-full rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-4 py-2 text-dark-900 dark:text-white"
                      placeholder="60"
                    />
                  </div>
                )}

                {newJob.scheduleType === 'once' && (
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                      Run At
                    </label>
                    <input
                      type="datetime-local"
                      value={newJob.at}
                      onChange={(e) => setNewJob({ ...newJob, at: new Date(e.target.value).toISOString() })}
                      className="w-full rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-4 py-2 text-dark-900 dark:text-white"
                    />
                  </div>
                )}

                <Input
                  label="Task"
                  value={newJob.task}
                  onChange={(e) => setNewJob({ ...newJob, task: e.target.value })}
                  placeholder="Generate daily report"
                />
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <Button variant="secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate}>Create Job</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Edit Job Modal */}
        {showEdit && selectedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <Card className="w-full max-w-md">
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-4">
                Edit Scheduled Job
              </h3>

              <div className="space-y-4">
                <Input
                  label="Job Name"
                  value={editJob.name}
                  onChange={(e) => setEditJob({ ...editJob, name: e.target.value })}
                  placeholder="Daily backup"
                />

                <div>
                  <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                    Schedule Type
                  </label>
                  <select
                    value={editJob.scheduleType}
                    onChange={(e) => setEditJob({ ...editJob, scheduleType: e.target.value as 'cron' | 'interval' | 'once' })}
                    className="w-full rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-4 py-2 text-dark-900 dark:text-white"
                  >
                    <option value="cron">Cron</option>
                    <option value="interval">Interval</option>
                    <option value="once">Once</option>
                  </select>
                </div>

                {editJob.scheduleType === 'cron' && (
                  <Input
                    label="Cron Expression"
                    value={editJob.expression}
                    onChange={(e) => setEditJob({ ...editJob, expression: e.target.value })}
                    placeholder="0 * * * * (every hour)"
                  />
                )}

                {editJob.scheduleType === 'interval' && (
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                      Interval (minutes)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={Math.round(editJob.milliseconds / 60000)}
                      onChange={(e) => setEditJob({ ...editJob, milliseconds: parseInt(e.target.value) * 60000 || 60000 })}
                      className="w-full rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-4 py-2 text-dark-900 dark:text-white"
                      placeholder="60"
                    />
                  </div>
                )}

                {editJob.scheduleType === 'once' && (
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1">
                      Run At
                    </label>
                    <input
                      type="datetime-local"
                      value={editJob.at ? editJob.at.slice(0, 16) : ''}
                      onChange={(e) => setEditJob({ ...editJob, at: new Date(e.target.value).toISOString() })}
                      className="w-full rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 px-4 py-2 text-dark-900 dark:text-white"
                    />
                  </div>
                )}

                <Input
                  label="Task"
                  value={editJob.task}
                  onChange={(e) => setEditJob({ ...editJob, task: e.target.value })}
                  placeholder="Generate daily report"
                />
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <Button variant="secondary" onClick={() => setShowEdit(false)}>
                  Cancel
                </Button>
                <Button onClick={handleEdit}>Save Changes</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
