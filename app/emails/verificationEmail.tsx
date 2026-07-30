import * as React from "react";
import {
    Body,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Preview,
    Section,
    Text,
} from "@react-email/components";

interface VerificationEmailProps {
    username: string;
    otp: string;
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://devevent.com";

export const VerificationEmail = ({
                                      username = "Developer",
                                      otp = "382910",
                                  }: VerificationEmailProps) => {
    const previewText = `Your DevEvent verification code is ${otp}`;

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
                        <Heading style={heading}>Verify your email 🔐</Heading>

                        <Text style={paragraph}>
                            Hello <strong>{username}</strong>,
                        </Text>

                        <Text style={paragraph}>
                            Thank you for registering with DevEvent. Please enter the following 6-digit code to verify your account and complete your signup:
                        </Text>

                        {/* OTP Code Box */}
                        <Section style={codeBox}>
                            <Text style={codeText}>{otp}</Text>
                        </Section>

                        <Text style={timerText}>
                            ⏱️ This code will expire in <strong>10 minutes</strong>. Do not share this code with anyone.
                        </Text>

                        <Hr style={hr} />

                        <Text style={paragraph}>
                            If you didn't attempt to sign up for DevEvent, you can safely ignore this message.
                        </Text>

                        <Text style={signOff}>
                            Best regards,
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

export default VerificationEmail;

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

const codeBox: React.CSSProperties = {
    backgroundColor: "#182830",
    borderRadius: "10px",
    border: "1px dashed #5dfeca",
    padding: "20px",
    textAlign: "center" as const,
    margin: "24px 0",
};

const codeText: React.CSSProperties = {
    color: "#5dfeca",
    fontSize: "36px",
    fontWeight: "bold",
    letterSpacing: "8px",
    fontFamily: "monospace",
    margin: "0",
};

const timerText: React.CSSProperties = {
    color: "#bdbdbd",
    fontSize: "13px",
    lineHeight: "20px",
    margin: "0 0 16px 0",
    textAlign: "center" as const,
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