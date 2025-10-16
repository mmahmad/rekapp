import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const isMember = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: session.user.id,
          groupId: groupId
        }
      }
    })

    if (!isMember) {
      return NextResponse.json({ error: "Not a member of this group" }, { status: 403 })
    }

    const recommendations = await prisma.recommendation.findMany({
      where: {
        groupId: groupId
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: {
            createdAt: "asc"
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json(recommendations)
  } catch (error) {
    console.error("Error fetching recommendations:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const isMember = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: session.user.id,
          groupId: groupId
        }
      }
    })

    if (!isMember) {
      return NextResponse.json({ error: "Not a member of this group" }, { status: 403 })
    }

    const body = await request.json()
    const { placeName, placeType, address, dishName, notes } = body

    if (!placeName || !placeType) {
      return NextResponse.json(
        { error: "Place name and type are required" },
        { status: 400 }
      )
    }

    const recommendation = await prisma.recommendation.create({
      data: {
        placeName,
        placeType,
        address,
        dishName,
        notes,
        authorId: session.user.id,
        groupId: groupId
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        comments: true
      }
    })

    return NextResponse.json(recommendation)
  } catch (error) {
    console.error("Error creating recommendation:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}
