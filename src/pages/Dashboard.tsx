import React, { useState } from 'react'
import Input from '@/components/Input'
import Button from '@/components/Button'
import Navbar from '@/components/Navbar'
import toast from 'react-hot-toast'
import { useGetRecipesQuery, useDeleteRecipeMutation, useUpdateRecipeMutation, type Recipe, type CreateRecipePayload } from '@/services/recipeAPI'
import { useFetchMeQuery, useUpdateUserMutation } from '@/services/authAPI'
import RecipeForm from '@/components/RecipeForm'

interface AccountData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  bio: string
  currentPassword: string
}

function Dashboard() {
    const { data: recipes, refetch } = useGetRecipesQuery({ skip: 0, limit: 10, sortBy: 'id', order: 'desc' })
  const [deleteRecipe, { isLoading: deletingRecipe }] = useDeleteRecipeMutation()
  const [updateRecipe, { isLoading: updatingRecipe }] = useUpdateRecipeMutation()
    const [updateUser] = useUpdateUserMutation()
    const { data: userData, isLoading: userLoading } = useFetchMeQuery()
  const [activeTab, setActiveTab] = useState<'profile'|'recipes' | 'settings' | 'security'>('recipes')
  const [showRecipeForm, setShowRecipeForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const [localRecipes, setLocalRecipes] = useState<Recipe[]>([])
  const [formData, setFormData] = useState<AccountData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    bio: '',
    currentPassword: '',
  })

  // Sync formData with userData when it loads
  React.useEffect(() => {
    if (userData) {
      setFormData(prev => ({
        ...prev,
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
      }))
    }
  }, [userData])

  React.useEffect(() => {
    if (recipes?.recipes) {
      setLocalRecipes(recipes.recipes)
    }
  }, [recipes])

  React.useEffect(() => {
    if (pendingDeleteId === null) return
    const timer = setTimeout(() => setPendingDeleteId(null), 4000)
    return () => clearTimeout(timer)
  }, [pendingDeleteId])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
        ...prev,
        [name]: value,
    }))
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userData) return

    try {
      await updateUser({
        id: userData.id,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
      }).unwrap()
      toast.success('Profile updated successfully')
    //   alert('Profile updated')
    } catch (err) {
      console.error(err)
        toast.error('Failed to update profile')
    //   alert('Failed to update profile')
    }
  }

  const handleRemoveRecipe = async (id: number) => {
    if (pendingDeleteId !== id) {
      setPendingDeleteId(id)
      toast('Click delete again to confirm', { icon: '⚠️' })
      return
    }

    try {
      await deleteRecipe(id).unwrap()
      setLocalRecipes(prev => prev.filter(r => r.id !== id))
      toast.success('Recipe deleted')
      refetch()
      setPendingDeleteId(null)
    } catch (error) {
      console.error(error)
      toast.error('Failed to delete recipe')
    }
  }

  const handleUpdateRecipeSubmit = async (payload: CreateRecipePayload) => {
    if (!editingRecipe) return

    try {
      const updated = await updateRecipe({ id: editingRecipe.id, ...payload }).unwrap()
      setLocalRecipes(prev => prev.map(r => r.id === updated.id ? { ...r, ...updated } : r))
      await refetch()
      toast.success('Recipe updated')
      setShowEditForm(false)
      setEditingRecipe(null)
    } catch (error) {
      console.error(error)
      toast.error('Failed to update recipe')
    }
  }

  const handleEditOpen = (recipe: Recipe) => {
    setEditingRecipe(recipe)
    setShowEditForm(true)
  }

  const handleEditClose = () => {
    setShowEditForm(false)
    setEditingRecipe(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome <span className='text-orange-500'>{userData?.firstName} {userData?.lastName}</span> to Your Dashboard</h1>
          <p className="text-gray-600">Manage your profile, Recipies, and preferences</p>
        </div>

        {/* Tab Navigation on dashboard */}
        <div className='flex justify-between items-center'>
        <div className="flex space-x-4 mb-8 border-b border-gray-200">
                      <button
            onClick={() => setActiveTab('recipes')}
            className={`py-3 px-4 font-medium transition-colors ${
              activeTab === 'recipes'
                ? 'text-orange-500 border-b-2 border-orange-500'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            recipes
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-3 px-4 font-medium transition-colors ${
              activeTab === 'profile'
                ? 'text-orange-500 border-b-2 border-orange-500'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`py-3 px-4 font-medium transition-colors ${
              activeTab === 'security'
                ? 'text-orange-500 border-b-2 border-orange-500'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Security
          </button>
        </div>
            <Button variant="primary" onClick={() => setShowRecipeForm(true)}>Create New Recipe</Button>
        </div>


        <div className="bg-white rounded-lg shadow">
          <form onSubmit={handleUpdateProfile} className="p-8">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {userLoading ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
                  </div>
                ) : (
                  <>
                <div className="flex items-center space-x-4 mb-8 pb-8 border-b">
                  <div className="w-24 h-24 bg-orange-200 rounded-full flex items-center justify-center text-4xl overflow-hidden">
                    {userData?.image ? <img src={userData.image} alt="" className="w-full h-full object-cover" /> : '👤'}
                  </div>
                  <div>
                    <button
                      type="button"
                      className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors mb-2"
                    >
                      Change Avatar
                    </button>
                    <p className="text-sm text-gray-600">JPG, GIF or PNG. Max size 2MB</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      value={userData?.username || ''}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed text-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-700"
                    />
                  </div>
                                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-700"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4">
                  <Button variant="secondary">Cancel</Button>
                  <Button variant="primary" type='submit'>Save Changes</Button>
                </div>
                  </>
                )}
              </div>
            )}



            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="border-b pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Password
                      </label>
                      <Input
                        type="password"
                        placeholder="Enter your current password"
                        value=""
                        onChange={() => {}}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <Input
                        type="password"
                        name="password"
                        placeholder="Enter new password"
                        value={formData.password}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm Password
                      </label>
                      <Input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm new password"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-b pb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Sessions</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">Current Session</p>
                        <p className="text-sm text-gray-600">Windows • Chrome</p>
                      </div>
                      <span className="text-green-600 text-sm font-medium">Active</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-4">
                  <Button variant="secondary">Cancel</Button>
                  <Button variant="primary">Update Password</Button>
                </div>
              </div>
            )}

            {/* Recipes Tab */}
            {activeTab === 'recipes' && (
    <div className="grid grid-cols-1 gap-4">
      {localRecipes.map((recipe) => (
        <div
          key={recipe.id}
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
        >
          <div className="flex gap-4">
            {recipe.image && (
              <img
                src={recipe.image}
                alt={recipe.name}
                className="w-24 h-24 object-cover rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/100';
                }}
              />
            )}
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {recipe.name}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-sm text-gray-600">
                <div>
                  <span className="font-semibold">Prep:</span> {recipe.prepTimeMinutes}m
                </div>
                <div>
                  <span className="font-semibold">Cook:</span> {recipe.cookTimeMinutes}m
                </div>
                <div>
                  <span className="font-semibold">Serves:</span> {recipe.servings}
                </div>
                <div>
                  <span className="font-semibold">Level:</span> {recipe.difficulty}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                {recipe.instructions?.[0]?.substring(0, 100)}...
              </p>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={() => handleEditOpen(recipe)}
              className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition font-semibold"
              disabled={updatingRecipe}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={()=>{handleRemoveRecipe(recipe.id)}}
              className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition font-semibold disabled:opacity-60"
              disabled={deletingRecipe}
            >
              {pendingDeleteId === recipe.id ? 'Confirm Delete' : 'Delete'}
            </button>
          </div>
        </div>
      ))}
    </div>
            )}
          </form>

          {/* Add Recipe Form Modal */}
          {showRecipeForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b px-8 py-6 flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">Add New Recipe</h3>
                  <button
                    onClick={() => setShowRecipeForm(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ✕
                  </button>
                </div>
                <RecipeForm 
                  onCreated={(recipe) => setLocalRecipes(prev => [recipe, ...prev])}
                  onSuccess={() => {
                    refetch();
                    setShowRecipeForm(false);
                  }}
                  onCancel={() => setShowRecipeForm(false)}
                />
              </div>
            </div>
          )}

          {/* Edit Recipe Form Modal */}
          {showEditForm && editingRecipe && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b px-8 py-6 flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">Edit Recipe</h3>
                  <button
                    onClick={handleEditClose}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ✕
                  </button>
                </div>
                <RecipeForm
                  initialRecipe={editingRecipe}
                  onSubmit={handleUpdateRecipeSubmit}
                  submitLabel="Update Recipe"
                  isSubmitting={updatingRecipe}
                  onCancel={handleEditClose}
                />
              </div>
            </div>
          )}

          {/* Danger Zone */}
          <div className="mt-8 p-6 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-lg font-semibold text-red-900 mb-4">Danger Zone</h3>
          <p className="text-red-800 mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
          <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors font-medium">
            Delete Account
          </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard