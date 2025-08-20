from django.shortcuts import render
from rest_framework import generics, viewsets, permissions
from django.contrib.auth.models import User
from .models import Workout, Goal
from .serializers import UserSerializer, WorkoutSerializer, GoalSerializer

# User signup endpoint
class SignupView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

# Workouts (CRUD)
class WorkoutViewSet(viewsets.ModelViewSet):
    serializer_class = WorkoutSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Workout.objects.filter(user=self.request.user)
        workout_type = self.request.query_params.get('type')
        day = self.request.query_params.get('day')
        if workout_type and workout_type != 'all':
            queryset = queryset.filter(type=workout_type)
        if day and day != 'all':
            queryset = queryset.filter(day=day)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

# Goals (CRUD)
class GoalViewSet(viewsets.ModelViewSet):
    serializer_class = GoalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Goal.objects.filter(user=self.request.user)
        category = self.request.query_params.get('category')
        status = self.request.query_params.get('status')
        if category and category != 'all':
            queryset = queryset.filter(category=category)
        if status and status != 'all':
            queryset = queryset.filter(status=status)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


