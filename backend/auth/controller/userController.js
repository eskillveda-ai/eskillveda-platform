// In userController.js
const User = require("../model/user.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const secret = process.env.jwtSecret || 'eskillveda_fallback_secret_key_12345';

async function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: "No token provided, authorization denied." });
    }
    
    try {
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ message: "Token is not valid." });
    }
}

async function handleUpdateProfile(req, res) {
    try {
        const { name, email } = req.body;
        const currentUserEmail = req.user.email;
        
        const updatedUser = await User.findOneAndUpdate(
            { email: currentUserEmail },
            { name: name, email: email },
            { new: true }
        );
        
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found." });
        }
        
        // Include user ID and role in the new token
        const newToken = jwt.sign({ 
            id: updatedUser._id,
            name: updatedUser.name, 
            email: updatedUser.email,
            role: updatedUser.role || 'student'
        }, secret);
        
        return res.status(200).json({ token: newToken });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "This email is already in use." });
        }
        return res.status(500).send("Internal Server Error");
    }
}

async function handleSignup(req, res) {
    try {
        const { name, email, password, role } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists with this email" });
        }
        
        // Hash the password
        const hashPassword = await bcrypt.hash(password, 10);
        
        // Create the new user in the database
        const user = await User.create({
            name: name,
            email: email,
            password: hashPassword,
            role: role || 'student'
        });
        
        // Create a token for the new user - INCLUDE USER ID AND ROLE
        const token = jwt.sign({ 
            id: user._id,
            name: user.name, 
            email: user.email,
            role: user.role
        }, secret);
        
        // Send the token and user details back to the frontend
        return res.status(200).json({ 
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar || null
            }
        });
    } catch (error) {
        console.error("Signup Error:", error);
        return res.status(500).send("Internal Server Error");
    }
}

async function handleLogin(req, res) {
    try {
        const { email, password, role } = req.body;
        
        // Find the user by email
        let user = await User.findOne({ email: email });
        if (!user) {
            return res.status(404).json({ message: "Invalid email or password" });
        }
        
        // Compare the provided password with the stored hash
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(404).json({ message: "Invalid email or password" });
        }
        
        // Determine role: honor explicit role from login request, or check if email is mentor, or default to stored role
        const isMentorEmail = email.toLowerCase().includes('mentor') || email.toLowerCase().includes('sujeetpandey502');
        const effectiveRole = role || (isMentorEmail ? 'mentor' : user.role) || 'student';
        
        // Persist updated role in DB if it changed
        if (user.role !== effectiveRole) {
            user.role = effectiveRole;
            if (typeof User.findOneAndUpdate === 'function') {
                await User.findOneAndUpdate({ email: email }, { role: effectiveRole });
            }
        }

        // Create a token for the logged-in user - INCLUDE USER ID AND ROLE
        const token = jwt.sign({ 
            id: user._id,
            name: user.name, 
            email: user.email,
            role: effectiveRole
        }, secret);
        
        // Send the token and user details back to the frontend
        return res.status(200).json({ 
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: effectiveRole,
                avatar: user.avatar || null
            }
        });
    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).send("Internal Server Error");
    }
}

async function handleSocialLogin(req, res) {
    try {
        const { name, email, role, provider, avatar } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required for social login." });
        }
        
        const cleanEmail = email.toLowerCase().trim();
        const isMentorEmail = cleanEmail.includes('mentor') || cleanEmail.includes('sujeetpandey502');
        const targetRole = role || (isMentorEmail ? 'mentor' : 'student');

        // Find if user already exists
        let user = await User.findOne({ email: cleanEmail });
        
        if (!user) {
            // Create user in database with hashed secure random password
            const dummyPassword = Math.random().toString(36).substring(2, 15) + '!A1';
            const hashPassword = await bcrypt.hash(dummyPassword, 10);
            user = await User.create({
                name: name || `${provider || 'Google'} User`,
                email: cleanEmail,
                password: hashPassword,
                role: targetRole,
                avatar: avatar || null,
                provider: provider || 'Google'
            });
            console.log(`[Database] Created new user in DB: ${cleanEmail} (${user.role}) via ${provider || 'Google'}`);
        } else {
            // If the user already exists, update role, avatar, or name if needed
            const updates = {};
            if (targetRole && user.role !== targetRole) updates.role = targetRole;
            if (avatar && user.avatar !== avatar) updates.avatar = avatar;
            if (name && (!user.name || user.name.includes('User'))) updates.name = name;
            
            if (Object.keys(updates).length > 0) {
                const updated = await User.findOneAndUpdate(
                    { email: cleanEmail },
                    updates,
                    { new: true }
                );
                if (updated) user = updated;
            }
            console.log(`[Database] Found existing user in DB: ${cleanEmail} (${user.role})`);
        }
        
        // Create token for the user
        const token = jwt.sign({ 
            id: user._id,
            name: user.name, 
            email: user.email,
            role: user.role || targetRole || 'student'
        }, secret);
        
        return res.status(200).json({ 
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || 'student',
                avatar: user.avatar || avatar || null,
                provider: user.provider || provider || 'Google'
            }
        });
    } catch (error) {
        console.error("Social Login Error:", error);
        return res.status(500).send("Internal Server Error");
    }
}

module.exports = {
    handleLogin,
    handleSignup,
    handleUpdateProfile,
    verifyToken,
    handleSocialLogin,
};
