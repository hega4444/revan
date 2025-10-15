"""
Script to create a test user for authentication testing
"""
import asyncio
from app.database import async_session_maker, init_db
from app.models.database import User
from app.core.security import get_password_hash
from sqlalchemy import select


async def create_test_user():
    """Create a test user with username 'user' and password 'password'"""
    await init_db()

    async with async_session_maker() as db:
        # Check if user already exists
        result = await db.execute(select(User).where(User.username == "user"))
        existing_user = result.scalar_one_or_none()

        if existing_user:
            print("✅ User 'user' already exists!")
            print(f"   Email: {existing_user.email}")
            print(f"   Username: {existing_user.username}")
            print(f"   Full Name: {existing_user.full_name}")
            return

        # Create new user
        user = User(
            email="user@example.com",
            username="user",
            full_name="Test User",
            hashed_password=get_password_hash("password"),
            is_active=True,
            is_superuser=False
        )

        db.add(user)
        await db.commit()
        await db.refresh(user)

        print("✅ Test user created successfully!")
        print(f"   Email: {user.email}")
        print(f"   Username: {user.username}")
        print(f"   Password: password")
        print(f"   Full Name: {user.full_name}")
        print("\n📝 Login credentials:")
        print('   {"username": "user", "password": "password"}')


if __name__ == "__main__":
    asyncio.run(create_test_user())
