import { NextResponse } from "next/server";
import { query, initDb } from "@/lib/db";
import { sendMembershipConfirmationEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    await initDb();
    const body = await request.json();
    const {
      fullName,
      studentId,
      department,
      email,
      phone,
      subteam,
      skills = "",
      motivation = "",
    } = body;

    const trimmedStudentId = typeof studentId === "string" ? studentId.trim() : "";
    const derivedBatch = trimmedStudentId.replace(/\D/g, "").slice(0, 2);

    if (!fullName || !trimmedStudentId || !department || !email || !phone || !subteam) {
      return NextResponse.json(
        { error: "Please provide all required fields." },
        { status: 400 }
      );
    }

    if (derivedBatch.length < 2) {
      return NextResponse.json(
        { error: "Student ID must include your 2-digit batch (e.g. 2104001)." },
        { status: 400 }
      );
    }

    const inserted = await query<{ id: number }>(
      `INSERT INTO membership_applications 
       (full_name, student_id, department, batch, email, phone, subteam, skills, motivation, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
       RETURNING id`,
      [
        fullName.trim(),
        trimmedStudentId,
        department.trim(),
        derivedBatch,
        email.trim().toLowerCase(),
        phone.trim(),
        subteam.trim(),
        skills.trim(),
        motivation.trim(),
      ]
    );

    const applicationId = inserted[0]?.id;

    // Send automated confirmation email via Nodemailer (awaited so serverless execution doesn't terminate before dispatch)
    let emailResult = { success: false, message: "Email dispatch bypassed" };
    try {
      emailResult = await sendMembershipConfirmationEmail({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        studentId: trimmedStudentId,
        department: department.trim(),
        batch: derivedBatch,
        subteam: subteam.trim(),
      });

      if (emailResult.success) {
        await query(
          `UPDATE membership_applications SET email_status = 'confirmation_sent', email_sent_at = CURRENT_TIMESTAMP WHERE id = $1`,
          [applicationId]
        );
      } else {
        await query(
          `UPDATE membership_applications SET email_status = $1 WHERE id = $2`,
          [emailResult.message.slice(0, 140), applicationId]
        );
      }
    } catch (err: unknown) {
      console.error("Email dispatch caught error:", err);
      const message = err instanceof Error ? err.message : "Email dispatch failed";
      emailResult = { success: false, message };
    }

    return NextResponse.json({
      success: true,
      applicationId,
      batch: derivedBatch,
      emailSent: emailResult.success,
      emailMessage: emailResult.message,
      message: "Membership application successfully submitted!",
    });
  } catch (error: unknown) {
    console.error("Membership Application Error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error submitting application.";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
