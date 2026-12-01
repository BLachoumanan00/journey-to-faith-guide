import { describe, expect, it } from "vitest";
import { isLinkedMentor, messageBody } from "./mentor-rules";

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
  it("does not submit empty messages", () => {
    expect(() => messageBody("  \n ")).toThrow("invalid-message");
    expect(messageBody(" Bonjour ")).toBe("Bonjour");
  });
});