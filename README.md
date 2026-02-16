# SocialHub - Modern Social Media Platform

A feature-rich social media platform built with Express.js, MongoDB, and vanilla JavaScript with a stunning modern UI.

## Features

### 🔐 Authentication
- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt

### 👤 User Profiles
- Customizable profiles with bio and profile pictures
- View follower/following counts
- User search functionality

### 📝 Posts
- Create posts with text and images
- Like/unlike posts
- Delete your own posts
- View feed from followed users
- Image upload support

### 💬 Comments
- Comment on posts
- Real-time comment updates
- Like comments
- Delete your own comments

### 👥 Social Features
- Follow/unfollow users
- Personalized feed based on following
- User profiles with post history

### 🎨 Modern UI
- Dark theme with vibrant gradients
- Smooth animations and transitions
- Responsive design
- Premium aesthetics with glassmorphism

## Tech Stack

### Backend
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Multer** - File uploads
- **bcryptjs** - Password hashing

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with modern features
- **Vanilla JavaScript** - Logic and interactivity
- **Font Awesome** - Icons

## Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **MongoDB** (running locally or MongoDB Atlas)
- **npm** or **yarn**

## Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd "c:\xampp\htdocs\Social Media Platform"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   The `.env` file is already created with default values:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/social_media_platform
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

   **Important:** Change the `JWT_SECRET` to a secure random string in production!

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # Windows (if MongoDB is installed as a service)
   net start MongoDB
   
   # Or start manually
   mongod
   ```

5. **Run the application**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

6. **Access the application**
   
   Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## Project Structure

```
Social Media Platform/
├── models/              # Database models
│   ├── User.js         # User model
│   ├── Post.js         # Post model
│   └── Comment.js      # Comment model
├── routes/             # API routes
│   ├── auth.js         # Authentication routes
│   ├── users.js        # User routes
│   ├── posts.js        # Post routes
│   └── comments.js     # Comment routes
├── middleware/         # Custom middleware
│   ├── auth.js         # JWT authentication
│   └── upload.js       # File upload configuration
├── public/             # Frontend files
│   ├── css/
│   │   └── style.css   # Styles
│   ├── js/
│   │   ├── api.js      # API client
│   │   ├── auth.js     # Auth logic
│   │   └── app.js      # Main app logic
│   └── index.html      # Main HTML file
├── uploads/            # Uploaded images (created automatically)
├── .env               # Environment variables
├── .gitignore         # Git ignore file
├── package.json       # Dependencies
└── server.js          # Express server
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/:username` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/:userId/follow` - Follow user
- `DELETE /api/users/:userId/follow` - Unfollow user
- `GET /api/users/search/:query` - Search users

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts/feed` - Get feed posts
- `GET /api/posts/user/:userId` - Get user posts
- `GET /api/posts/:postId` - Get single post
- `DELETE /api/posts/:postId` - Delete post
- `POST /api/posts/:postId/like` - Like/unlike post

### Comments
- `POST /api/comments` - Create comment
- `GET /api/comments/post/:postId` - Get post comments
- `DELETE /api/comments/:commentId` - Delete comment
- `POST /api/comments/:commentId/like` - Like/unlike comment

## Usage

1. **Register an account**
   - Click "Sign up" on the login page
   - Fill in your details
   - You'll be automatically logged in

2. **Create posts**
   - Use the post composer at the top of the feed
   - Add text and/or images
   - Click "Post" to share

3. **Interact with posts**
   - Like posts by clicking the heart icon
   - Comment on posts
   - View user profiles by clicking on names

4. **Follow users**
   - Visit user profiles
   - Click "Follow" to see their posts in your feed

5. **Manage your profile**
   - Click your avatar in the navbar
   - Select "My Profile"
   - View your posts and stats

## Features in Detail

### Post Creation
- Text posts up to 5000 characters
- Image uploads (JPEG, PNG, GIF, WebP)
- Maximum file size: 5MB
- Automatic image preview

### Feed Algorithm
- Shows posts from users you follow
- Shows your own posts
- Sorted by newest first
- Pagination support

### Like System
- Toggle likes on posts and comments
- Real-time like count updates
- Visual feedback for liked items

### Follow System
- Follow/unfollow any user
- View followers and following lists
- Personalized feed based on follows

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- Input validation
- XSS protection through HTML escaping
- File type validation for uploads

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check the `MONGODB_URI` in `.env`
- Verify MongoDB is accessible on port 27017

### Port Already in Use
- Change the `PORT` in `.env` to another port
- Or stop the process using port 5000

### Images Not Uploading
- Check that the `uploads` folder exists
- Verify file size is under 5MB
- Ensure file type is supported (JPEG, PNG, GIF, WebP)

### Login Issues
- Clear browser cache and cookies
- Check browser console for errors
- Verify MongoDB is running

## Future Enhancements

- [ ] Real-time notifications
- [ ] Direct messaging
- [ ] Story feature
- [ ] Video uploads
- [ ] Hashtags and trending topics
- [ ] Advanced search filters
- [ ] Email verification
- [ ] Password reset
- [ ] Two-factor authentication
- [ ] Dark/light theme toggle

## License

MIT License - feel free to use this project for learning or building your own social media platform!

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.

## Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ using Express.js and MongoDB
