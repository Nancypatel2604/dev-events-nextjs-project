import * as React from "react";
import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Text,
} from "@react-email/components";

interface WelcomeEmailProps {
    username: string;
    loginUrl?: string;
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://devevent.com";

export const WelcomeEmail = ({
                                 username = "Developer",
                                 loginUrl = `${baseUrl}/sign-in`,
                             }: WelcomeEmailProps) => {
    const previewText = `Welcome to DevEvent, ${username}! Explore top tech conferences, meetups, and hackathons.`;

    return (
        <Html>
            <Head />
            <Preview>{previewText}</Preview>
            <Body style={main}>
                <Container style={container}>
                    {/* Header Logo */}
                    <Section style={header}>
                        <Img
                            src={`${baseUrl}/icons/logo.png`}
                            width="36"
                            height="36"
                            alt="DevEvent Logo"
                            style={logo}
                        />
                        <Text style={brandName}>DevEvent</Text>
                    </Section>

                    {/* Main Content Card */}
                    <Section style={contentCard}>
                        <Heading style={heading}>Welcome aboard, {username}! 👋</Heading>

                        <Text style={paragraph}>
                            We're thrilled to have you join <strong>DevEvent</strong> — the ultimate hub for developer conferences, hackathons, and tech meetups worldwide.
                        </Text>

                        <Text style={paragraph}>
                            Here is what you can do right away:
                        </Text>

                        {/* Feature List */}
                        <Section style={bulletSection}>
                            <Text style={bulletPoint}>
                                ⚡ <strong>Explore Featured Events:</strong> Discover upcoming workshops and global hackathons tailored to your tech stack.
                            </Text>
                            <Text style={bulletPoint}>
                                🎟️ <strong>Instant Booking:</strong> Secure your spot in one click and track all your passes under "My Bookings".
                            </Text>
                            <Text style={bulletPoint}>
                                🚀 <strong>Host & Organize:</strong> Planning a meetup? Create and manage your events seamlessly.
                            </Text>
                        </Section>

                        {/* Action CTA */}
                        <Section style={ctaSection}>
                            <Button style={button} href={loginUrl}>
                                Explore Tech Events
                            </Button>
                        </Section>

                        <Text style={paragraph}>
                            If you have any questions or need help setting up your profile, feel free to reach out to our team at{" "}
                            <Link href="mailto:support@devevent.com" style={link}>
                                support@devevent.com
                            </Link>.
                        </Text>

                        <Hr style={hr} />

                        <Text style={footerText}>
                            Happy coding,
                            <br />
                            <strong>The DevEvent Team</strong>
                        </Text>
                    </Section>

                    {/* Footer Subtext */}
                    <Section style={footer}>
                        <Text style={subFooterText}>
                            © {new Date().getFullYear()} DevEvent Inc. All rights reserved.
                        </Text>
                        <Text style={subFooterText}>
                            You received this email because you registered on DevEvent.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
};

export default WelcomeEmail;

/* ---------------- Inline Styles for Cross-Client Compatibility ---------------- */

const main: React.CSSProperties = {
    backgroundColor: "#04150f",
    fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif',
};

const container: React.CSSProperties = {
    margin: "0 auto",
    padding: "40px 20px",
    maxWidth: "580px",
};

const header: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    marginBottom: "24px",
};

const logo: React.CSSProperties = {
    display: "inline-block",
    verticalAlign: "middle",
};

const brandName: React.CSSProperties = {
    display: "inline-block",
    verticalAlign: "middle",
    color: "#ffffff",
    fontSize: "22px",
    fontWeight: "bold",
    margin: "0 0 0 10px",
};

const contentCard: React.CSSProperties = {
    backgroundColor: "#0d161a",
    borderRadius: "12px",
    border: "1px solid #182830",
    padding: "32px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
};

const heading: React.CSSProperties = {
    color: "#5dfeca",
    fontSize: "24px",
    fontWeight: "bold",
    margin: "0 0 16px 0",
};

const paragraph: React.CSSProperties = {
    color: "#e7f2ff",
    fontSize: "15px",
    lineHeight: "24px",
    margin: "0 0 16px 0",
};

const bulletSection: React.CSSProperties = {
    backgroundColor: "#182830",
    borderRadius: "8px",
    padding: "16px 20px",
    margin: "20px 0",
};

const bulletPoint: React.CSSProperties = {
    color: "#e7f2ff",
    fontSize: "14px",
    lineHeight: "22px",
    margin: "8px 0",
};

const ctaSection: React.CSSProperties = {
    textAlign: "center" as const,
    margin: "28px 0",
};

const button: React.CSSProperties = {
    backgroundColor: "#5dfeca",
    color: "#04150f",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: "bold",
    textDecoration: "none",
    textAlign: "center" as const,
    display: "inline-block",
    padding: "12px 28px",
};

const link: React.CSSProperties = {
    color: "#5dfeca",
    textDecoration: "underline",
};

const hr: React.CSSProperties = {
    borderColor: "#182830",
    margin: "24px 0",
};

const footerText: React.CSSProperties = {
    color: "#bdbdbd",
    fontSize: "14px",
    lineHeight: "20px",
    margin: "0",
};

const footer: React.CSSProperties = {
    textAlign: "center" as const,
    marginTop: "24px",
};

const subFooterText: React.CSSProperties = {
    color: "#bdbdbd",
    fontSize: "12px",
    margin: "4px 0",
};