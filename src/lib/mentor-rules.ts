export type MentorLink = { mentor_id: string; seeker_id: string };

export function isLinkedMentor(links: MentorLink[], mentorId: string, studentId: string) {
  return links.some((link) => link.mentor_id === mentorId && link.seeker_id === studentId);
}

export function canUnlink(link: MentorLink, userId: string) {
  return link.mentor_id === userId || link.seeker_id === userId;
}

export function messageBody(value: string) {
  const body = value.trim();
  if (!body || body.length > 4000) throw new Error("invalid-message");
  return body;
}