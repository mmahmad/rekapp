"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import AddRecommendationModal from "@/components/AddRecommendationModal"

interface Recommendation {
  id: string
  placeName: string
  placeType: string
  address: string | null
  dishName: string | null
  notes: string | null
  createdAt: string
  author: {
    id: string
    name: string | null
    email: string
  }
  comments: Array<{
    id: string
    content: string
    createdAt: string
    author: {
      id: string
      name: string | null
      email: string
    }
  }>
}

interface Group {
  id: string
  name: string
  description: string | null
  members: Array<{
    user: {
      id: string
      name: string | null
      email: string
    }
  }>
}

export default function GroupPage() {
  const router = useRouter()
  const params = useParams()
  const groupId = params.groupId as string

  const [group, setGroup] = useState<Group | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({})
  const [submittingComment, setSubmittingComment] = useState<string | null>(null)

  const fetchGroup = async () => {
    try {
      const response = await fetch("/api/groups")
      if (response.ok) {
        const data = await response.json()
        const currentGroup = data.find((g: any) => g.id === groupId)
        setGroup(currentGroup || null)
      }
    } catch (error) {
      console.error("Error fetching group:", error)
    }
  }

  const fetchRecommendations = async () => {
    try {
      const response = await fetch(`/api/groups/${groupId}/recommendations`)
      if (response.ok) {
        const data = await response.json()
        setRecommendations(data)
      }
    } catch (error) {
      console.error("Error fetching recommendations:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroup()
    fetchRecommendations()
  }, [groupId])

  const handleAddComment = async (recommendationId: string) => {
    const content = commentInputs[recommendationId]
    if (!content?.trim()) return

    setSubmittingComment(recommendationId)
    try {
      const response = await fetch(`/api/recommendations/${recommendationId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      })

      if (response.ok) {
        setCommentInputs({ ...commentInputs, [recommendationId]: "" })
        await fetchRecommendations()
      }
    } catch (error) {
      console.error("Error adding comment:", error)
    } finally {
      setSubmittingComment(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Group not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 
              onClick={() => router.push("/groups")}
              className="text-2xl font-bold text-gray-900 cursor-pointer"
            >
              Rekapp
            </h1>
            <form action="/api/auth/signout" method="POST">
              <button
                type="submit"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push("/groups")}
            className="text-blue-600 hover:text-blue-700 text-sm mb-2"
          >
            ← Back to groups
          </button>
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{group.name}</h2>
              {group.description && (
                <p className="text-gray-600 mt-1">{group.description}</p>
              )}
              <p className="text-sm text-gray-500 mt-2">
                {group.members.length} members
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add Recommendation
            </button>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 mb-4">No recommendations yet</p>
            <p className="text-sm text-gray-500">Be the first to add one!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {recommendations.map((rec) => (
              <div key={rec.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {rec.placeName}
                    </h3>
                    <p className="text-sm text-gray-500">{rec.placeType}</p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(rec.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {rec.dishName && (
                  <div className="mb-2">
                    <span className="text-sm font-medium text-gray-700">Try: </span>
                    <span className="text-sm text-gray-900">{rec.dishName}</span>
                  </div>
                )}

                {rec.address && (
                  <p className="text-sm text-gray-600 mb-2">{rec.address}</p>
                )}

                {rec.notes && (
                  <p className="text-gray-700 mb-3">{rec.notes}</p>
                )}

                <div className="text-sm text-gray-500 mb-4">
                  Recommended by {rec.author.name || rec.author.email}
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3 text-sm">
                    Comments ({rec.comments.length})
                  </h4>
                  
                  <div className="space-y-3 mb-3">
                    {rec.comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 rounded p-3">
                        <p className="text-sm text-gray-900 mb-1">{comment.content}</p>
                        <p className="text-xs text-gray-500">
                          {comment.author.name || comment.author.email} · {" "}
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentInputs[rec.id] || ""}
                      onChange={(e) => 
                        setCommentInputs({ ...commentInputs, [rec.id]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleAddComment(rec.id)
                        }
                      }}
                      placeholder="Add a comment..."
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={() => handleAddComment(rec.id)}
                      disabled={submittingComment === rec.id || !commentInputs[rec.id]?.trim()}
                      className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <AddRecommendationModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchRecommendations}
        groupId={groupId}
      />
    </div>
  )
}
