import * as React from "react";
import { Html } from "@react-email/html";
import { Head } from "@react-email/head";
import { Preview } from "@react-email/preview";
import { Body } from "@react-email/body";
import { Container } from "@react-email/container";
import { Section } from "@react-email/section";
import { Heading } from "@react-email/heading";
import { Text } from "@react-email/text";
import { Img } from "@react-email/img";
import { Button } from "@react-email/button";
import { Link } from "@react-email/link";
import { Hr } from "@react-email/hr";

interface ResetPasswordEmailProps {
    username?: string;
    resetUrl: string;
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://devevent.com";

export const ResetPasswordEmail = ({
                                       username = "Developer",
                                       resetUrl = `${baseUrl}/reset-password?token=sample-token`,
                                   }: ResetPasswordEmailProps) => {
    const previewText = `Reset your DevEvent password`;

    return (
        <Html>
            <Head />
            <Preview>{previewText}</Preview>
            <Body style={main}>
                <Container style={container}>
                    {/* Header Branding */}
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

                    {/* Main Card */}
                    <Section style={contentCard}>
                        <Heading style={heading}>Reset your password 🔑</Heading>

                        <Text style={paragraph}>
                            Hello <strong>{username}</strong>,
                        </Text>

                        <Text style={paragraph}>
                            We received a request to reset the password for your DevEvent account. Click the button below to choose a new password:
                        </Text>

                        {/* Reset CTA Button */}
                        <Section style={ctaSection}>
                            <Button style={button} href={resetUrl}>
                                Reset Password
                            </Button>
                        </Section>

                        <Text style={timerText}>
                            ⏱️ This link is valid for <strong>15 minutes</strong>. For security, do not share this link with anyone.
                        </Text>

                        <Text style={fallbackText}>
                            If the button above doesn't work, copy and paste this URL into your browser:
                            <br />
                            <Link href={resetUrl} style={link}>
                                {resetUrl}
                            </Link>
                        </Text>

                        <Hr style={hr} />

                        <Text style={paragraph}>
                            If you did not request a password reset, you can safely ignore this email — your account remains secure and your current password will stay unchanged.
                        </Text>

                        <Text style={signOff}>
                            Regards,
                            <br />
                            <strong>The DevEvent Security Team</strong>
                        </Text>
                    </Section>

                    {/* Footer Subtext */}
                    <Section style={footer}>
                        <Text style={subFooterText}>
                            © {new Date().getFullYear()} DevEvent Inc. All rights reserved.
                        </Text>
                        <Text style={subFooterText}>
                            This is an automated notification. Please do not reply directly to this email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
};

export default ResetPasswordEmail;

/* ---------------- Inline Styles for Cross-Client Rendering ---------------- */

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

const timerText: React.CSSProperties = {
    color: "#bdbdbd",
    fontSize: "13px",
    lineHeight: "20px",
    margin: "0 0 16px 0",
    textAlign: "center" as const,
};

const fallbackText: React.CSSProperties = {
    color: "#bdbdbd",
    fontSize: "12px",
    lineHeight: "18px",
    wordBreak: "break-all" as const,
    margin: "16px 0",
};

const link: React.CSSProperties = {
    color: "#5dfeca",
    textDecoration: "underline",
};

const hr: React.CSSProperties = {
    borderColor: "#182830",
    margin: "24px 0",
};

const signOff: React.CSSProperties = {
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