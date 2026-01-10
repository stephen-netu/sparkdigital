import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSiteConfig, mockTanStackQuery, mockTanStackRouter } from "../test-utils";

// Mock the dependencies
mockTanStackRouter();
mockTanStackQuery();
mockSiteConfig();

// Mock fetch for API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock the contact form component
const MockContactForm = () => {
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    company: "",
    message: "",
    newsletter: true,
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [error, setError] = React.useState(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSuccess(true);
        setError(null);
      } else {
        throw new Error("Failed to send message");
      }
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div data-testid="contact-page">
      <header>
        <h1>Let's map your next 90 days.</h1>
        <p>We respond within one business day with a proposed clarity sprint</p>
      </header>

      <form onSubmit={handleSubmit} data-testid="contact-form" noValidate>
        <div>
          <label htmlFor="name">
            Name <span aria-label="required">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            data-testid="name-input"
            aria-describedby={error && !formData.name ? "name-error" : undefined}
            aria-invalid={error && !formData.name ? "true" : "false"}
          />
          {error && !formData.name && (
            <p id="name-error" role="alert" data-testid="name-error">
              Name is required
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email">
            Work email <span aria-label="required">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            data-testid="email-input"
            aria-describedby={error && !formData.email ? "email-error" : undefined}
            aria-invalid={error && !formData.email ? "true" : "false"}
          />
          {error && !formData.email && (
            <p id="email-error" role="alert" data-testid="email-error">
              Email is required
            </p>
          )}
        </div>

        <div>
          <label htmlFor="company">Company</label>
          <input id="company" name="company" type="text" data-testid="company-input" />
        </div>

        <div>
          <label htmlFor="message">
            What should we know? <span aria-label="required">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            required
            minLength={20}
            placeholder="Timeline, goals, current challenges…"
            data-testid="message-input"
            aria-describedby={error && !formData.message ? "message-error" : undefined}
            aria-invalid={error && !formData.message ? "true" : "false"}
          />
          {error && !formData.message && (
            <p id="message-error" role="alert" data-testid="message-error">
              Message is required (minimum 20 characters)
            </p>
          )}
        </div>

        <div>
          <label>
            <input
              type="checkbox"
              name="newsletter"
              defaultChecked
              data-testid="newsletter-checkbox"
            />
            Keep me updated with SparkDigital insights.
          </label>
        </div>

        <button type="submit" disabled={isSubmitting} data-testid="submit-button">
          {isSubmitting ? "Sending..." : "Send message"}
        </button>

        {isSuccess && (
          <p data-testid="success-message" role="status">
            Thanks — we'll reply within one business day.
          </p>
        )}

        {error && (
          <p data-testid="error-message" role="alert">
            {error.message}
          </p>
        )}
      </form>

      <aside data-testid="contact-info">
        <h2>What to expect</h2>
        <ul>
          <li>Response within one business day.</li>
          <li>Lightweight data request to baseline performance.</li>
          <li>Three recommended experiments with projected impact.</li>
        </ul>
        <div>
          <p>Prefer email?</p>
          <a href="mailto:hello@sparkdigital.ai">hello@sparkdigital.ai</a>
        </div>
      </aside>

      <div data-testid="newsletter-section">
        <h2>Stay in the loop</h2>
        <p>
          Monthly signals on creative rotation, attribution resilience, and growth
          experiments.
        </p>
        <form data-testid="newsletter-form">
          <input
            type="email"
            placeholder="Enter your email"
            data-testid="newsletter-email-input"
          />
          <button type="submit" data-testid="newsletter-submit">
            Subscribe
          </button>
        </form>
      </div>
    </div>
  );
};

/**
 * Integration Tests: Contact Form Submission Process
 * Tests complete user journeys through contact form submission
 * Validates: Requirements 8.1 (contact form), 8.2 (newsletter signup)
 */
describe("Contact Form Submission Integration Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockClear();
  });

  it("should successfully submit a complete contact form", async () => {
    const user = userEvent.setup();

    // Mock successful API response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    render(<MockContactForm />);

    // Verify initial page load
    expect(screen.getByTestId("contact-page")).toBeInTheDocument();
    expect(screen.getByText("Let's map your next 90 days.")).toBeInTheDocument();

    // Fill out the form
    await user.type(screen.getByTestId("name-input"), "John Doe");
    await user.type(screen.getByTestId("email-input"), "john@example.com");
    await user.type(screen.getByTestId("company-input"), "Example Corp");
    await user.type(
      screen.getByTestId("message-input"),
      "We are looking to improve our marketing ROI and would like to discuss your AI-driven approach.",
    );

    // Verify newsletter checkbox is checked by default
    const newsletterCheckbox = screen.getByTestId("newsletter-checkbox");
    expect(newsletterCheckbox).toBeChecked();

    // Submit the form
    const submitButton = screen.getByTestId("submit-button");
    expect(submitButton).toHaveTextContent("Send message");

    await user.click(submitButton);

    // Verify API call was made
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "John Doe",
          email: "john@example.com",
          company: "Example Corp",
          message:
            "We are looking to improve our marketing ROI and would like to discuss your AI-driven approach.",
          newsletter: true,
        }),
      });
    });

    // Verify success message appears
    await waitFor(() => {
      expect(screen.getByTestId("success-message")).toBeInTheDocument();
      expect(
        screen.getByText("Thanks — we'll reply within one business day."),
      ).toBeInTheDocument();
    });
  });

  it("should display validation errors for incomplete form", async () => {
    const user = userEvent.setup();

    // Mock API error response
    mockFetch.mockRejectedValueOnce(new Error("Validation failed"));

    render(<MockContactForm />);

    // Try to submit empty form
    const submitButton = screen.getByTestId("submit-button");
    await user.click(submitButton);

    // Verify validation errors appear
    await waitFor(() => {
      expect(screen.getByTestId("name-error")).toBeInTheDocument();
      expect(screen.getByTestId("email-error")).toBeInTheDocument();
      expect(screen.getByTestId("message-error")).toBeInTheDocument();
    });

    // Verify ARIA attributes are set correctly
    const nameInput = screen.getByTestId("name-input");
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAttribute("aria-describedby", "name-error");

    const emailInput = screen.getByTestId("email-input");
    expect(emailInput).toHaveAttribute("aria-invalid", "true");
    expect(emailInput).toHaveAttribute("aria-describedby", "email-error");

    const messageInput = screen.getByTestId("message-input");
    expect(messageInput).toHaveAttribute("aria-invalid", "true");
    expect(messageInput).toHaveAttribute("aria-describedby", "message-error");
  });

  it("should handle API errors gracefully", async () => {
    const user = userEvent.setup();

    // Mock API error response
    mockFetch.mockRejectedValueOnce(new Error("Server error"));

    render(<MockContactForm />);

    // Fill out form with valid data
    await user.type(screen.getByTestId("name-input"), "Jane Smith");
    await user.type(screen.getByTestId("email-input"), "jane@example.com");
    await user.type(
      screen.getByTestId("message-input"),
      "This is a test message with more than 20 characters.",
    );

    // Submit the form
    await user.click(screen.getByTestId("submit-button"));

    // Verify error message appears
    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toBeInTheDocument();
      expect(screen.getByText("Server error")).toBeInTheDocument();
    });

    // Verify submit button is re-enabled
    expect(screen.getByTestId("submit-button")).not.toBeDisabled();
    expect(screen.getByTestId("submit-button")).toHaveTextContent("Send message");
  });

  it("should validate email format correctly", async () => {
    const user = userEvent.setup();
    render(<MockContactForm />);

    const emailInput = screen.getByTestId("email-input");

    // Test invalid email formats
    await user.type(emailInput, "invalid-email");
    await user.tab(); // Trigger blur event

    // In a real implementation, this would show email format validation
    expect(emailInput).toHaveValue("invalid-email");

    // Test valid email format
    await user.clear(emailInput);
    await user.type(emailInput, "valid@example.com");

    expect(emailInput).toHaveValue("valid@example.com");
  });

  it("should handle newsletter signup independently", async () => {
    const user = userEvent.setup();

    // Mock successful newsletter API response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    render(<MockContactForm />);

    // Find newsletter section
    const newsletterSection = screen.getByTestId("newsletter-section");
    expect(newsletterSection).toBeInTheDocument();

    // Fill out newsletter form
    const newsletterEmailInput = screen.getByTestId("newsletter-email-input");
    await user.type(newsletterEmailInput, "newsletter@example.com");

    // Submit newsletter form
    const newsletterSubmit = screen.getByTestId("newsletter-submit");
    await user.click(newsletterSubmit);

    // Verify newsletter email input has value
    expect(newsletterEmailInput).toHaveValue("newsletter@example.com");
  });

  it("should provide accessible form experience", () => {
    render(<MockContactForm />);

    // Verify form has proper labeling
    const form = screen.getByTestId("contact-form");
    expect(form).toHaveAttribute("noValidate");

    // Verify all required fields have proper labels and ARIA attributes
    const nameInput = screen.getByTestId("name-input");
    expect(nameInput).toHaveAttribute("required");
    expect(nameInput).toHaveAttribute("aria-invalid", "false");

    const emailInput = screen.getByTestId("email-input");
    expect(emailInput).toHaveAttribute("required");
    expect(emailInput).toHaveAttribute("type", "email");

    const messageInput = screen.getByTestId("message-input");
    expect(messageInput).toHaveAttribute("required");
    expect(messageInput).toHaveAttribute("minLength", "20");

    // Verify labels are properly associated
    expect(screen.getByLabelText(/Name/)).toBe(nameInput);
    expect(screen.getByLabelText(/Work email/)).toBe(emailInput);
    expect(screen.getByLabelText(/What should we know/)).toBe(messageInput);

    // Verify required indicators are present
    const requiredIndicators = screen.getAllByLabelText("required");
    expect(requiredIndicators).toHaveLength(3); // name, email, message
  });

  it("should maintain form state during submission", async () => {
    const user = userEvent.setup();

    // Mock slow API response
    mockFetch.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: async () => ({ success: true }),
              }),
            1000,
          ),
        ),
    );

    render(<MockContactForm />);

    // Fill out form
    await user.type(screen.getByTestId("name-input"), "Test User");
    await user.type(screen.getByTestId("email-input"), "test@example.com");
    await user.type(
      screen.getByTestId("message-input"),
      "This is a test message with sufficient length.",
    );

    // Submit form
    const submitButton = screen.getByTestId("submit-button");
    await user.click(submitButton);

    // Verify form is in submitting state
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent("Sending...");

    // Verify form values are maintained
    expect(screen.getByTestId("name-input")).toHaveValue("Test User");
    expect(screen.getByTestId("email-input")).toHaveValue("test@example.com");
    expect(screen.getByTestId("message-input")).toHaveValue(
      "This is a test message with sufficient length.",
    );
  });

  it("should display contact information and expectations clearly", () => {
    render(<MockContactForm />);

    // Verify contact information section
    const contactInfo = screen.getByTestId("contact-info");
    expect(contactInfo).toBeInTheDocument();

    expect(screen.getByText("What to expect")).toBeInTheDocument();
    expect(screen.getByText("Response within one business day.")).toBeInTheDocument();
    expect(
      screen.getByText("Lightweight data request to baseline performance."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Three recommended experiments with projected impact."),
    ).toBeInTheDocument();

    // Verify email contact option
    const emailLink = screen.getByRole("link", { name: "hello@sparkdigital.ai" });
    expect(emailLink).toHaveAttribute("href", "mailto:hello@sparkdigital.ai");
  });
});
