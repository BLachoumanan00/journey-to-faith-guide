import { describe, expect, it } from "vitest";
import { canUnlink, isLinkedMentor, messageBody } from "./mentor-rules";

describe("mentor student access", () => {
  const links = [{ mentor_id: "mentor-1", seeker_id: "student-1" }];
  it("allows the linked mentor to review that student's lesson", () => {
    expect(isLinkedMentor(links, "mentor-1", "student-1")).toBe(true);
  });
  it("does not allow an unrelated mentor or student to review it", () => {
    expect(isLinkedMentor(links, "mentor-2", "student-1")).toBe(false);
    expect(isLinkedMentor(links, "mentor-1", "student-2")).toBe(false);
    expect(isLinkedMentor(links, "student-1", "mentor-1")).toBe(false);
  });
  it("allows the mentor to unlink their student", () => {
    expect(canUnlink(links[0]!, "mentor-1")).toBe(true);
  });
  it("allows the student to unlink their mentor", () => {
    expect(canUnlink(links[0]!, "student-1")).toBe(true);
  });
  it("does not allow an unrelated account to unlink them", () => {
    expect(canUnlink(links[0]!, "someone-else")).toBe(false);
  });
  it("does not submit empty messages", () => {
    expect(() => messageBody("  \n ")).toThrow("invalid-message");
    expect(messageBody(" Bonjour ")).toBe("Bonjour");
  });
});