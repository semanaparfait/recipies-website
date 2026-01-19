import { useState } from 'react';
import Input from '@/components/Input'
import Button from '@/components/Button'
import { useCreateRecipeMutation } from '@/services/recipeAPI'
import toast from 'react-hot-toast';

interface RecipeFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function RecipeForm({ onSuccess, onCancel }: RecipeFormProps) {
    const [createRecipe, { isLoading }] = useCreateRecipeMutation();
    const [recipeFormData, setRecipeFormData] = useState({
        name: '',
        cuisine: '',
        servings: '',
        prepTimeMinutes: '',
        cookTimeMinutes: '',
        difficulty: 'Medium',
        instructions: '',
        image: '',
    });

    const handleAddRecipe = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!recipeFormData.name || !recipeFormData.cuisine || !recipeFormData.servings) {
            toast.error('Please fill in required fields');
            return;
        }

        try {
            // Prepare payload for API
            const payload = {
                name: recipeFormData.name,
                cuisine: recipeFormData.cuisine,
                servings: parseInt(recipeFormData.servings) || 1,
                prepTimeMinutes: parseInt(recipeFormData.prepTimeMinutes) || 0,
                cookTimeMinutes: parseInt(recipeFormData.cookTimeMinutes) || 0,
                difficulty: recipeFormData.difficulty,
                instructions: recipeFormData.instructions ? [recipeFormData.instructions] : [],
                ingredients: [],
                tags: [],
                mealType: [],
                caloriesPerServing: 0,
                image: recipeFormData.image || 'https://via.placeholder.com/300',
            };
            
            await createRecipe(payload).unwrap();
            toast.success('Recipe added successfully');
            
            // Reset form
            setRecipeFormData({
                name: '',
                cuisine: '',
                servings: '',
                prepTimeMinutes: '',
                cookTimeMinutes: '',
                difficulty: 'Medium',
                instructions: '',
                image: '',
            });
            
            // Call success callback
            onSuccess?.();
        } catch (err) {
            console.error(err);
            toast.error('Failed to add recipe');
        }
    };

    const handleCancel = () => {
        setRecipeFormData({
            name: '',
            cuisine: '',
            servings: '',
            prepTimeMinutes: '',
            cookTimeMinutes: '',
            difficulty: 'Medium',
            instructions: '',
            image: '',
        });
        onCancel?.();
    };




  return (
                    <form onSubmit={handleAddRecipe} className="p-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Recipe Name *
                          </label>
                          <Input 
                            type="text"
                            name="name" 
                            placeholder="Enter recipe name"
                            value={recipeFormData.name} 
                            onChange={(e)=> setRecipeFormData({...recipeFormData, name: e.target.value})} 
                          />
                        </div>
    
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Cuisine *
                          </label>
                          <Input 
                            type="text"
                            name="cuisine" 
                            placeholder="e.g., Italian, Asian, Mexican"
                            value={recipeFormData.cuisine} 
                            onChange={(e)=> setRecipeFormData({...recipeFormData, cuisine: e.target.value})} 
                          />
                        </div>
    
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Servings *
                          </label>
                          <Input 
                            type="text"
                            name="servings" 
                            placeholder="Number of servings"
                            value={recipeFormData.servings} 
                            onChange={(e)=> setRecipeFormData({...recipeFormData, servings: e.target.value})} 
                          />
                        </div>
    
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Prep Time (minutes)
                          </label>
                          <Input 
                            type="text"
                            name="prepTimeMinutes" 
                            placeholder="Preparation time in minutes"
                            value={recipeFormData.prepTimeMinutes} 
                            onChange={(e)=> setRecipeFormData({...recipeFormData, prepTimeMinutes: e.target.value})} 
                          />
                        </div>
    
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Cook Time (minutes)
                          </label>
                          <Input 
                            type="text"
                            name="cookTimeMinutes" 
                            placeholder="Cooking time in minutes"
                            value={recipeFormData.cookTimeMinutes} 
                            onChange={(e)=> setRecipeFormData({...recipeFormData, cookTimeMinutes: e.target.value})} 
                          />
                        </div>
    
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Difficulty Level
                          </label>
                          <select
                            name="difficulty"
                            value={recipeFormData.difficulty}
                            onChange={(e)=> setRecipeFormData({...recipeFormData, difficulty: e.target.value})}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                          >
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                          </select>
                        </div>
                      </div>
    
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Image URL
                        </label>
                        <Input 
                          type="text"
                          name="image" 
                          placeholder="https://example.com/image.jpg"
                          value={recipeFormData.image} 
                          onChange={(e)=> setRecipeFormData({...recipeFormData, image: e.target.value})} 
                        />
                      </div>
    
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Instructions
                        </label>
                        <textarea
                          name="instructions"
                          placeholder="Enter detailed cooking instructions..."
                          value={recipeFormData.instructions}
                          onChange={(e) => setRecipeFormData({ ...recipeFormData, instructions: e.target.value })}
                          rows={6}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-700"
                        />
                      </div>
    
                      <div className="flex justify-end gap-4">
                        <Button 
                          variant="secondary" 
                          type="button"
                          onClick={handleCancel}
                          disabled={isLoading}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={isLoading}>
                          {isLoading ? 'Adding...' : 'Add Recipe'}
                        </Button>
                      </div>
                    </form>
  );
}
