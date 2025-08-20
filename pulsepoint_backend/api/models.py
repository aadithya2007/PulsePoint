from django.db import models
from djongo import models
from django.contrib.auth.models import User

class Workout(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    weight = models.FloatField()
    sets = models.IntegerField()
    reps = models.IntegerField()
    day = models.CharField(max_length=20)
    type = models.CharField(max_length=20)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.user.username}"


class Goal(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    description = models.TextField()  # NEW
    target_value = models.FloatField()
    current_value = models.FloatField()  # RENAMED
    unit = models.CharField(max_length=20)  # NEW
    category = models.CharField(max_length=50)  # NEW
    deadline = models.DateField()  # RENAMED
    status = models.CharField(max_length=20, default="not_started")  # NEW

    def __str__(self):
        return f"{self.title} - {self.user.username}"
        # api/models.py
from djongo import models



# Create your models here.
