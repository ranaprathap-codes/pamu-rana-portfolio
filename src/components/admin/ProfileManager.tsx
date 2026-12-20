'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Save, Trash2 } from 'lucide-react';
import { saveProfile } from '@/app/admin/actions';
import { authClient } from '@/lib/auth-client';
import type { EducationItem, Profile } from '@/types/database';

export function ProfileManager({ initialProfile }: { initialProfile: Profile }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [identityTitle, setIdentityTitle] = useState(initialProfile.identity_title);
  const [tagline, setTagline] = useState(initialProfile.tagline);
  const [bio, setBio] = useState(initialProfile.bio);
  const [location, setLocation] = useState(initialProfile.location);
  const [email, setEmail] = useState(initialProfile.email);
  const [githubUrl, setGithubUrl] = useState(initialProfile.github_url || '');
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile.linkedin_url || '');
  const [leetcodeUrl, setLeetcodeUrl] = useState(initialProfile.leetcode_url || '');
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatar_url || '');
  const [resumeUrl, setResumeUrl] = useState(initialProfile.resume_url || '');
  const [interestsText, setInterestsText] = useState(initialProfile.interests.join(', '));
  const [education, setEducation] = useState<EducationItem[]>(initialProfile.education);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    setChangingPassword(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        toast.error(error.message || 'Could not update password.');
        return;
      }
      toast.success('Admin password updated.');
      setCurrentPassword('');
      setNewPassword('');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveProfile(initialProfile.id, {
        full_name: fullName,
        identity_title: identityTitle,
        tagline,
        bio,
        location,
        email,
        github_url: githubUrl || null,
        linkedin_url: linkedinUrl || null,
        leetcode_url: leetcodeUrl || null,
        avatar_url: avatarUrl || null,
        resume_url: resumeUrl || null,
        interests: interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        education,
      });
      if (!res.ok) {
        toast.error(res.error || 'Failed to update profile.');
        return;
      }
      toast.success('Profile updated across portfolio.');
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Identity, Portrait &amp; Education
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-5 py-2 text-xs font-semibold text-[#080B16]"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Identity Title</label>
          <input
            type="text"
            required
            value={identityTitle}
            onChange={(e) => setIdentityTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">Tagline</label>
        <input
          type="text"
          required
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">Bio</label>
        <textarea
          rows={3}
          required
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Location</label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Portrait Image URL (upload via Media Manager)
          </label>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Interests (comma separated)
          </label>
          <input
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">GitHub URL</label>
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">LinkedIn URL</label>
          <input
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">LeetCode URL</label>
          <input
            type="url"
            value={leetcodeUrl}
            onChange={(e) => setLeetcodeUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">Resume URL (optional)</label>
        <input
          type="url"
          value={resumeUrl}
          onChange={(e) => setResumeUrl(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>

      {/* Education Items */}
      <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            Education Entries
          </h3>
          <button
            type="button"
            onClick={() =>
              setEducation((prev) => [
                ...prev,
                { institution: '', degree: '', period: '', status: 'Ongoing', highlight: '' },
              ])
            }
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--accent-cyan)]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Education
          </button>
        </div>

        {education.map((item, idx) => (
          <div key={idx} className="rounded-2xl border border-[var(--border-subtle)] bg-black/15 p-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Degree"
                value={item.degree}
                onChange={(e) => {
                  const next = [...education];
                  next[idx] = { ...next[idx], degree: e.target.value };
                  setEducation(next);
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                placeholder="Institution"
                value={item.institution}
                onChange={(e) => {
                  const next = [...education];
                  next[idx] = { ...next[idx], institution: e.target.value };
                  setEducation(next);
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Period"
                value={item.period}
                onChange={(e) => {
                  const next = [...education];
                  next[idx] = { ...next[idx], period: e.target.value };
                  setEducation(next);
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                placeholder="Status"
                value={item.status}
                onChange={(e) => {
                  const next = [...education];
                  next[idx] = { ...next[idx], status: e.target.value };
                  setEducation(next);
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3 py-1.5 text-xs text-[var(--text-primary)]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Highlight"
                  value={item.highlight}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx] = { ...next[idx], highlight: e.target.value };
                    setEducation(next);
                  }}
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setEducation((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg border border-red-500/30 px-2.5 text-red-400"
                  aria-label="Remove education row"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
  </form>

  <form onSubmit={handlePasswordChange} className="glass-panel mt-6 rounded-3xl p-6 space-y-4">
    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
      Administrator Security — Change Password
    </h3>
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Current Password
        </label>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          New Password (min 8 chars)
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
        />
      </div>
    </div>
    <button
      type="submit"
      disabled={changingPassword}
      className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-5 py-2 text-xs font-semibold text-[var(--accent-cyan)]"
    >
      {changingPassword ? 'Updating...' : 'Update Password'}
    </button>
  </form>
  </>
  );
}
