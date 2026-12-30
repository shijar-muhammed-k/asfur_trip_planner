from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pwdlib import PasswordHash

from db.database import get_db
from models.users import User
from core.identity import create_access_token
from schemas.auth import SignUpResponseSchema, LoginSchema, LoginResponseSchema, SignupSchema

router = APIRouter()
password_hash = PasswordHash.recommended()

@router.post("/signup")
def user_signup(data: SignupSchema, db: Session = Depends(get_db)) -> SignUpResponseSchema:
    data.password = password_hash.hash(data.password)
    try:
        user = User(**data.model_dump())
        db.add(user)
        db.commit()
    except Exception as e:
        db.rollback()

        if "UniqueViolation" in str(e):
            raise HTTPException(status_code=409, detail="Email already exists")

        raise HTTPException(status_code=400, detail="Error occurred while signing up")

    access_token = create_access_token(data={"body": str(user.id)})
    
    return SignUpResponseSchema(
        message="User signed up successfully",
        token=access_token,
        name=user.name,
        role=user.role
    )


@router.post("/login")
def user_login(data: LoginSchema, db: Session = Depends(get_db)) -> LoginResponseSchema:
    result = db.query(User).filter(User.email == data.email).first()
    if not result:
        raise HTTPException(status_code=404, detail="User not found")

    if not password_hash.verify(data.password, result.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token(data={"body": str(result.id)})

    return LoginResponseSchema(
        message="User logged in successfully",
        token=access_token,
        name=result.name,
        role=result.role
    )