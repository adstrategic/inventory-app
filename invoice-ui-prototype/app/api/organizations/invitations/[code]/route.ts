import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const EXPRESS_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.EXPRESS_API_URL ||
  "http://localhost:4000";

// GET - Verificar código de invitación (público)
export async function GET(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const { code } = params;

    const response = await fetch(
      `${EXPRESS_API_URL}/api/organizations/invitations/${code}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || "Código de invitación no encontrado" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error verifying invitation:", error);
    return NextResponse.json(
      { error: "Error de conexión con el servidor" },
      { status: 500 }
    );
  }
}

// DELETE - Cancelar invitación
export async function DELETE(
  request: NextRequest,
  { params }: { params: { code: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { code } = params;

    const response = await fetch(
      `${EXPRESS_API_URL}/api/organizations/invitations/${code}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || data.message || "Error al cancelar invitación" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error cancelling invitation:", error);
    return NextResponse.json(
      { error: "Error de conexión con el servidor" },
      { status: 500 }
    );
  }
}
