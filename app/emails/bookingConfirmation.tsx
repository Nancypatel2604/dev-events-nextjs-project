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

interface BookingConfirmationEmailProps {
    username?: string;
    eventTitle: string;
    eventDate: string;
    eventTime: string;
    eventLocation: string;
    eventMode?: string;
    bookingId: string;
    eventUrl?: string;
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://devevent.com";

export const BookingConfirmationEmail = ({
                                             username = "Developer",
                                             eventTitle = "Next.js Global Developer Summit",
                                             eventDate = "October 14, 2026",
                                             eventTime = "10:00 AM EST",
                                             eventLocation = "San Francisco Convention Center / Online",
                                             eventMode = "Hybrid",
                                             bookingId = "DE-89201-X",
                                             eventUrl = `${baseUrl}/events/nextjs-summit-2026`,
                                         }: BookingConfirmationEmailProps) => {
    const previewText = `Booking Confirmed: You're attending ${eventTitle}!`;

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
                        <Heading style={heading}>Booking Confirmed! 🎉</Heading>

                        <Text style={paragraph}>
                            Hi <strong>{username}</strong>,
                        </Text>

                        <Text style={paragraph}>
                            Your spot is officially locked in! Here is your event pass and confirmation summary:
                        </Text>

                        {/* Event Ticket Card */}
                        <Section style={ticketCard}>
                            <Text style={eventBadge}>{eventMode.toUpperCase()}</Text>
                            <Heading style={ticketTitle}>{eventTitle}</Heading>

                            <Hr style={ticketHr} />

                            <Section style={detailRow}>
                                <Text style={detailLabel}>📅 Date & Time</Text>
                                <Text style={detailValue}>{eventDate} at {eventTime}</Text>
                            </Section>

                            <Section style={detailRow}>
                                <Text style={detailLabel}>📍 Venue / Mode</Text>
                                <Text style={detailValue}>{eventLocation}</Text>
                            </Section>

                            <Section style={detailRow}>
                                <Text style={detailLabel}>🎟️ Ticket ID</Text>
                                <Text style={ticketIdValue}>{bookingId}</Text>
                            </Section>
                        </Section>

                        {/* View Event Button */}
                        <Section style={ctaSection}>
                            <Button style={button} href={eventUrl}>
                                View Event Details
                            </Button>
                        </Section>

                        <Text style={paragraph}>
                            Need to make changes or manage your bookings? You can access all your passes directly inside your{" "}
                            <Link href={`${baseUrl}/my-bookings`} style={link}>
                                DevEvent Dashboard
                            </Link>.
                        </Text>

                        <Hr style={hr} />

                        <Text style={signOff}>
                            See you at the event!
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
                            This email serves as your official digital receipt for booking reference {bookingId}.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
};

export default BookingConfirmationEmail;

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

const ticketCard: React.CSSProperties = {
    backgroundColor: "#182830",
    borderRadius: "10px",
    border: "1px solid #233b47",
    padding: "24px",
    margin: "24px 0",
};

const eventBadge: React.CSSProperties = {
    color: "#5dfeca",
    backgroundColor: "#0d161a",
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: "bold",
    letterSpacing: "1px",
    margin: "0 0 12px 0",
};

const ticketTitle: React.CSSProperties = {
    color: "#ffffff",
    fontSize: "20px",
    fontWeight: "bold",
    margin: "0 0 16px 0",
};

const ticketHr: React.CSSProperties = {
    borderColor: "#233b47",
    margin: "16px 0",
};

const detailRow: React.CSSProperties = {
    marginBottom: "12px",
};

const detailLabel: React.CSSProperties = {
    color: "#bdbdbd",
    fontSize: "12px",
    margin: "0 0 2px 0",
    textTransform: "uppercase" as const,
    letterSpacing: "0.5px",
};

const detailValue: React.CSSProperties = {
    color: "#e7f2ff",
    fontSize: "14px",
    fontWeight: "500",
    margin: "0",
};

const ticketIdValue: React.CSSProperties = {
    color: "#5dfeca",
    fontSize: "15px",
    fontFamily: "monospace",
    fontWeight: "bold",
    margin: "0",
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