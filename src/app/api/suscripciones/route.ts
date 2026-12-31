
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
    const secret = process.env.GOOGLE_SCRIPT_SECRET;

    if (!scriptUrl || !secret) {
      return NextResponse.json(
        { success: false, message: "Servicio no configurado." },
        { status: 500 }
      );
    }

    const datos = await request.json();

    const nombre = String(datos.nombre || "").trim();
    const correo = String(datos.correo || "").trim().toLowerCase();
    const whatsapp = String(datos.whatsapp || "").trim();
    const interes = String(datos.interes || "").trim();

    if (!nombre || nombre.length > 100) {
      return NextResponse.json(
        { success: false, message: "Escribe un nombre válido." },
        { status: 400 }
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
      correo.length > 254
    ) {
      return NextResponse.json(
        { success: false, message: "Escribe un correo válido." },
        { status: 400 }
      );
    }

    if (whatsapp.length > 30 || interes.length > 150) {
      return NextResponse.json(
        { success: false, message: "Revisa los datos ingresados." },
        { status: 400 }
      );
    }

    if (datos.autorizacion_datos !== true) {
      return NextResponse.json(
        { success: false, message: "Debes autorizar el tratamiento de datos." },
        { status: 400 }
      );
    }

    const respuesta = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        secret,
        nombre,
        correo,
        whatsapp,
        interes,
        autorizacion_datos: true,
        autorizacion_comercial:
          datos.autorizacion_comercial === true,
        website: String(datos.website || ""),
      }),
      redirect: "follow",
      cache: "no-store",
    });

    if (!respuesta.ok) {
      throw new Error("Error al conectar con Google Sheets.");
    }

    const resultado = await respuesta.json();

    if (!resultado.success) {
      return NextResponse.json(
        { success: false, message: resultado.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "¡Gracias! Tu suscripción fue registrada.",
    });

  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "No fue posible completar la inscripción. Inténtalo nuevamente.",
      },
      { status: 500 }
    );
  }
}
