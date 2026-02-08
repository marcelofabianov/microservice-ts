import { User } from "@user/domain/user";

describe("User", () => {
  it("should create a user with name and email", () => {
    const user = new User("John Doe", "john@example.com");
    
    expect(user.name).toBe("John Doe");
    expect(user.email).toBe("john@example.com");
  });
});
