# # core/views.py
# from django.shortcuts import render, redirect
# from django.http import JsonResponse
# from django.contrib.auth import authenticate, login, logout
# from django.contrib.auth.decorators import login_required
# from django.contrib.auth.models import User
# from django.views.decorators.csrf import csrf_exempt
# from .models import File,Team, TeamMembership
# from django.http import FileResponse, Http404
# import os
# from django.conf import settings
# import json
# from django.views.decorators.http import require_POST
# import json
# from django.contrib.auth.decorators import login_required
# from django.http import JsonResponse
# from .models import File, Folder, TeamMembership

# # ======================
# # PUBLIC PAGES
# # ======================

# def login_page(request):
#     """ Show login page or redirect if already logged in """
#     if request.user.is_authenticated:
#         if not request.session.get("team_id"):
#             return redirect("team_page")
#         return redirect("dashboard_page")
#     return render(request, "auth/login.html")



# def register_page(request):
#     """ Show register page or redirect if already logged in """
#     if request.user.is_authenticated:
#         if not request.session.get("team_id"):
#             return redirect("team_page")
#         return redirect("dashboard_page")
#     return render(request, "auth/register.html")


# # ======================
# # AUTH APIs
# # ======================

# @csrf_exempt
# def register_api(request):
#     """ Create account + login user """
#     if request.method == "POST":
#         data = json.loads(request.body)

#         full_name = data.get("fullName")
#         email = data.get("email")
#         password = data.get("password")

#         if not email or not password:
#             return JsonResponse({"error": "Email & password required"}, status=400)

#         # already exists?
#         if User.objects.filter(username=email).exists():
#             return JsonResponse({"error": "User already exists"}, status=400)

#         # create user
#         user = User.objects.create_user(
#             username=email,
#             email=email,
#             password=password,
#             first_name=full_name or ""
#         )

#         # login user
#         login(request, user)

#         # return JsonResponse({"message": "ok"})
#         return JsonResponse({"redirect":"/team/"})

#     return JsonResponse({"error": "Invalid request"}, status=405)


# @csrf_exempt
# def login_api(request):
#     """ Login user and create session """
#     if request.method == "POST":
#         data = json.loads(request.body)

#         email = data.get("email")
#         password = data.get("password")

#         user = authenticate(username=email, password=password)

#         if not user:
#             return JsonResponse({"error": "Invalid email or password"}, status=400)

#         login(request, user)

#         # return JsonResponse({"message": "ok"})
#         return JsonResponse({"redirect":"/team/"})

#     return JsonResponse({"error": "Invalid request"}, status=405)

# @login_required
# def team_page(request):
#     teams = TeamMembership.objects.filter(user=request.user).select_related("team")

#     return render(request, "team/team-select.html", {
#         "teams": teams
#     })

# @csrf_exempt
# @login_required
# def select_team_api(request):
#     if request.method == "POST":
#         data = json.loads(request.body)
#         team_id = data.get("team_id")

#         membership = TeamMembership.objects.get(
#             user=request.user,
#             team_id=team_id
#         )

#         # Save in session
#         request.session["team_id"] = team_id
#         request.session["role"] = membership.role

#         # return JsonResponse({"redirect": "/dashboard/"})
#         # Decide redirect
#         if membership.role == "viewer":
#             return JsonResponse({"redirect": "/dashboard/readonly/"})
#         else:
#             return JsonResponse({"redirect": "/dashboard/"})
        
#     return JsonResponse({"error": "Invalid request"}, status=405)


# @login_required
# def current_user(request):
#     return JsonResponse({
#         "email": request.user.email,
#         "name": request.user.first_name or request.user.username
#     })
# @login_required
# def current_team(request):

#     team_id = request.session.get("team_id")
#     role = request.session.get("role")

#     if not team_id or not role:
#         return JsonResponse({"error": "No team selected"}, status=403)

#     team = Team.objects.get(id=team_id)

#     return JsonResponse({
#         "id": team.id,
#         "name": team.name,
#         "role": role
#     })
# def logout_view(request):
#     """ Logout user """
#     logout(request)
#     return redirect("login_page")

# @login_required
# def my_teams(request):
#     memberships = TeamMembership.objects.filter(user=request.user).select_related("team")

#     data = [{
#         "team": {
#             "id": m.team.id,
#             "name": m.team.name,
#             "description": getattr(m.team, "description", "")
#         },
#         "role": m.role
#     } for m in memberships]

#     return JsonResponse(data, safe=False)

# @csrf_exempt
# @login_required
# def create_team(request):
#     if request.method == "POST":
#         data = json.loads(request.body)

#         name = data.get("name")
#         description = data.get("description", "")

#         if not name:
#             return JsonResponse({"error": "Team name required"}, status=400)

#         # Create team
#         team = Team.objects.create(name=name)

#         # Add creator as admin
#         TeamMembership.objects.create(
#             user=request.user,
#             team=team,
#             role="admin"
#         )

#         return JsonResponse({
#             "message": "created",
#             "team_id": team.id
#         })

#     return JsonResponse({"error": "Invalid request"}, status=405)

# # ======================
# # PROTECTED PAGES
# # ======================
# @login_required
# def dashboard_page(request):

#     # 1️⃣ read team from session (this is what your code uses everywhere else)
#     team_id = request.session.get("team_id")

#     if not team_id:
#         return redirect("/team/")

#     # 2️⃣ ensure user belongs to this team
#     membership = TeamMembership.objects.filter(
#         user=request.user,
#         team_id=team_id
#     ).select_related("team").first()

#     if not membership:
#         return redirect("/team/")

#     team = membership.team

#     # 3️⃣ load folder + file data
#     folders = Folder.objects.filter(team=team, parent=None)
#     files = File.objects.filter(team=team, folder=None)

#     return render(request, "dashboard/dashboard.html", {
#         "team": team,
#         "folders": folders,
#         "files": files,
#     })

# @login_required
# def dashboard_readonly_page(request):

#     team_id = request.session.get("team_id")

#     if not team_id:
#         return redirect("/team/")

#     if request.session.get("role") != "viewer":
#         return redirect("/dashboard/")

#     membership = TeamMembership.objects.filter(
#         user=request.user,
#         team_id=team_id
#     ).select_related("team").first()

#     if not membership:
#         return redirect("/team/")

#     team = membership.team

#     folders = Folder.objects.filter(team=team, parent=None)
#     files = File.objects.filter(team=team, folder=None)

#     return render(request, "dashboard/dashboard_readonly.html", {
#         "team": team,
#         "folders": folders,
#         "files": files,
#     })

# @login_required
# def team_page(request):
#     return render(request, "team/team-select.html")


# # ======================
# # FILE UPLOAD API
# # ======================
# @csrf_exempt
# @login_required
# def upload_file(request):

#     if request.method != "POST":
#         return JsonResponse({"error": "POST only"}, status=405)

#     team_id = request.POST.get("team_id")
#     folder_id = request.POST.get("folder_id") or None
#     upload = request.FILES["file"]

#     if not TeamMembership.objects.filter(user=request.user, team_id=team_id).exists():
#         return JsonResponse({"error": "Forbidden"}, status=403)

#     file = File.objects.create(
#         file = upload,
#         name = upload.name,   # <-- ADD THIS
#         team_id = team_id,
#         folder_id = folder_id,
#         uploaded_by = request.user
#     )

#     return JsonResponse({"status": "ok", "id": file.id})

# @login_required
# @require_POST
# def set_current_team(request):
#     data = json.loads(request.body)
#     team_id = data.get("team_id")

#     if not TeamMembership.objects.filter(user=request.user, team_id=team_id).exists():
#         return JsonResponse({"error": "Forbidden"}, status=403)

#     request.session["current_team_id"] = team_id
#     return JsonResponse({"status": "ok"})

# @login_required
# def get_current_team(request):
#     team_id = request.session.get("current_team_id")

#     if not team_id:
#         return JsonResponse({"team": None})

#     return JsonResponse({"team_id": team_id})


# # core/views.py

# @login_required
# def list_files(request):
#     team_id = request.GET.get("team")
#     folder_id = request.GET.get("folder") or None

#     if not TeamMembership.objects.filter(user=request.user, team_id=team_id).exists():
#         return JsonResponse({"error": "Forbidden"}, status=403)

#     folders = list(Folder.objects.filter(team_id=team_id, parent_id=folder_id).values("id", "name", "created_at"))

#     # Updated to include size and use consistent date naming
#     files_qs = File.objects.filter(team_id=team_id, folder_id=folder_id)
#     files_data = []
#     for f in files_qs:
#         files_data.append({
#             "id": f.id,
#             "name": f.name,
#             "size": f.file.size, # Send the actual file size
#             "created_at": f.created_at,
#         })

#     return JsonResponse({"folders": folders, "files": files_data})

# @login_required
# def download_file(request, file_id):
#     try:
#         obj = File.objects.get(id=file_id)
#     except File.DoesNotExist: raise Http404()

#     if not TeamMembership.objects.filter(user=request.user, team=obj.team).exists():
#         return JsonResponse({"error": "Forbidden"}, status=403)

#     # Check if we want to preview or download
#     is_preview = request.GET.get('preview') == 'true'
    
#     return FileResponse(
#         open(obj.file.path, 'rb'),
#         as_attachment=not is_preview, # If preview=true, show in browser
#         filename=obj.name
#     )

# @login_required
# def create_folder_api(request):
#     if request.method != "POST":
#         return JsonResponse({"error": "POST only"}, status=405)

#     data = json.loads(request.body)

#     name = data.get("name")
#     team_id = data.get("team_id")
#     parent = data.get("parent")

#     if not name:
#         return JsonResponse({"error": "Name required"}, status=400)

#     if not TeamMembership.objects.filter(user=request.user, team_id=team_id).exists():
#         return JsonResponse({"error": "Forbidden"}, status=403)

#     folder = Folder.objects.create(
#         name=name,
#         team_id=team_id,
#         parent_id=parent
#     )

#     return JsonResponse({"id": folder.id, "name": folder.name})

from django.shortcuts import render, redirect
from django.contrib.auth import logout

def login_page(request):
    if request.user.is_authenticated:
        return redirect("team_page")
    return render(request, "auth/login.html")


def register_page(request):
    if request.user.is_authenticated:
        return redirect("team_page")
    return render(request, "auth/register.html")


def logout_view(request):
    logout(request)
    return redirect("login_page")



from django.http import JsonResponse
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
import json

def api_register(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=400)

    data = json.loads(request.body)

    full_name = data.get("fullName")
    email = data.get("email")
    password = data.get("password")

    if not full_name or not email or not password:
        return JsonResponse({"error": "Missing fields"}, status=400)

    if User.objects.filter(username=email).exists():
        return JsonResponse({"error": "Email already registered"}, status=400)

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=full_name
    )

    login(request, user)

    return JsonResponse({"message": "Account created"})

def api_login(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=400)

    data = json.loads(request.body)

    email = data.get("email")
    password = data.get("password")

    user = authenticate(request, username=email, password=password)

    if not user:
        return JsonResponse({"error": "Invalid email or password"}, status=401)

    login(request, user)

    return JsonResponse({"message": "Login successful"})


def api_logout(request):
    logout(request)
    return JsonResponse({"message": "Logged out"})

from django.contrib.auth.decorators import login_required

@login_required
def team_page(request):
    return render(request, "team/team-select.html")


from django.http import JsonResponse
from django.contrib.auth.decorators import login_required

@login_required
def api_me(request):
    user = request.user
    return JsonResponse({
        "id": user.id,
        "email": user.username,
        "name": user.first_name,
    })

from .models import TeamMembership

@login_required
def api_my_teams(request):

    memberships = TeamMembership.objects.filter(user=request.user)

    teams = [
        {
            "id": m.team.id,
            "name": m.team.name,
            "role": m.role
        }
        for m in memberships
    ]

    return JsonResponse({"teams": teams})

from .models import Team

@login_required
def api_create_team(request):
    import json
    data = json.loads(request.body)

    name = data.get("name")

    if not name:
        return JsonResponse({"error": "Team name required"}, status=400)

    team = Team.objects.create(name=name)

    TeamMembership.objects.create(
        user=request.user,
        team=team,
        role="admin"
    )

    return JsonResponse({"message": "team created"})

import json
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from .models import TeamMembership

@login_required
def api_select_team(request):
    data = json.loads(request.body)
    team_id = data.get("team_id")

    membership = TeamMembership.objects.filter(
        user=request.user,
        team_id=team_id
    ).first()

    if not membership:
        return JsonResponse({"error": "Not allowed"}, status=403)

    request.session["team_id"] = team_id

    return JsonResponse({"message": "ok"})


@login_required
def api_select_team(request):
    data = json.loads(request.body)
    team_id = data.get("team_id")

    membership = TeamMembership.objects.filter(
        user=request.user,
        team_id=team_id
    ).first()

    if not membership:
        return JsonResponse({"error": "Not allowed"}, status=403)

    request.session["team_id"] = team_id

    return JsonResponse({"message": "ok"})



from .models import TeamMembership, Team

@login_required
def api_current_team(request):

    team_id = request.session.get("team_id")

    if not team_id:
        return JsonResponse({"error": "No team selected"}, status=403)

    membership = TeamMembership.objects.filter(
        user=request.user,
        team_id=team_id
    ).first()

    if not membership:
        return JsonResponse({"error": "Access denied"}, status=403)

    return JsonResponse({
        "id": membership.team.id,
        "name": membership.team.name,
        "role": membership.role
    })


from django.contrib.auth.decorators import login_required

@login_required
def dashboard_page(request):

    if "team_id" not in request.session:
        return redirect("team_page")

    return render(request, "dashboard/dashboard.html")

def get_user_team(request):
    team_id = request.session.get("team_id")

    if not team_id:
        return None, JsonResponse({"error": "No team selected"}, status=403)

    membership = TeamMembership.objects.filter(
        user=request.user,
        team_id=team_id
    ).first()

    if not membership:
        return None, JsonResponse({"error": "Access denied"}, status=403)

    return membership, None

from .models import Team, TeamMembership, Folder, File
@login_required
def api_files(request):

    membership, err = get_user_team(request)
    if err:
        return err

    team = membership.team

    folder_id = request.GET.get("folder")

    if folder_id:
        parent = Folder.objects.filter(id=folder_id, team=team).first()
    else:
        parent = None

    folders = Folder.objects.filter(team=team, parent=parent)
    files = File.objects.filter(team=team, folder=parent)

    return JsonResponse({
        "folders": [
            {"id": f.id, "name": f.name, "is_starred": f.is_starred}
            for f in folders
        ],
        "files": [
            {"id": f.id, 
             "name": f.name,
             "size": f.file.size,
             "updated": f.created_at.strftime("%Y-%m-%d %H:%M"), "is_starred": f.is_starred}
            for f in files
        ]
    })


@login_required
def api_toggle_star(request):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=405)

    membership, err = get_user_team(request)
    if err:
        return err

    try:
        data = json.loads(request.body)
    except:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    item_type = data.get("type")
    item_id = data.get("id")

    if item_type == "file":
        obj = File.objects.filter(id=item_id, team=membership.team).first()
    else:
        obj = Folder.objects.filter(id=item_id, team=membership.team).first()

    if not obj:
        return JsonResponse({"error": "Not found"}, status=404)

    obj.is_starred = not obj.is_starred
    obj.save()

    return JsonResponse({"starred": obj.is_starred})

from django.views.decorators.csrf import csrf_exempt
@login_required
def api_upload(request):

    membership, err = get_user_team(request)
    if err:
        return err

    if membership.role == "viewer":
        return JsonResponse({"error": "Not allowed"}, status=403)

    file = request.FILES.get("file")
    team_id = request.POST.get("team_id")
    folder_id = request.POST.get("folder_id")

    if not file:
        return JsonResponse({"error": "No file"}, status=400)

    if str(membership.team.id) != str(team_id):
        return JsonResponse({"error": "Invalid team"}, status=403)

    folder = None
    if folder_id:
        folder = Folder.objects.filter(id=folder_id, team=membership.team).first()

    obj = File.objects.create(
        file=file,
        name=file.name,
        team=membership.team,
        folder=folder,
        uploaded_by=request.user
    )

    return JsonResponse({"message": "uploaded", "id": obj.id})


@login_required
def api_create_folder(request):

    membership, err = get_user_team(request)
    if err:
        return err

    if membership.role == "viewer":
        return JsonResponse({"error": "Not allowed"}, status=403)

    data = json.loads(request.body)

    name = data.get("name")
    parent_id = data.get("parent")

    if not name:
        return JsonResponse({"error": "Name required"}, status=400)

    parent = None
    if parent_id:
        parent = Folder.objects.filter(id=parent_id, team=membership.team).first()

    folder = Folder.objects.create(
        name=name,
        team=membership.team,
        parent=parent
    )

    return JsonResponse({"message": "created", "id": folder.id})

from django.http import FileResponse
import os

@login_required
def api_download_file(request, file_id):

    membership, err = get_user_team(request)
    if err:
        return err

    file = File.objects.filter(id=file_id, team=membership.team).first()

    if not file:
        return JsonResponse({"error": "File not found"}, status=404)

    return FileResponse(
        file.file.open('rb'),
        as_attachment=True,
        filename=file.name
    )




@csrf_exempt
@login_required
def api_delete(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)
    obj_type = data["type"]
    obj_id = data["id"]

    if obj_type == "file":
        File.objects.filter(id=obj_id).delete()

    elif obj_type == "folder":
        Folder.objects.filter(id=obj_id).delete()

    return JsonResponse({"success": True})

@csrf_exempt
@login_required
def api_rename(request):
    data = json.loads(request.body)

    if data["type"] == "file":
        obj = File.objects.get(id=data["id"])
    else:
        obj = Folder.objects.get(id=data["id"])

    obj.name = data["name"]
    obj.save()

    return JsonResponse({"success": True})


@csrf_exempt
@login_required
def api_move(request):
    data = json.loads(request.body)

    item_type = data["type"]
    item_id = data["id"]
    folder_id = data.get("folder_id")

    if item_type == "file":
        obj = File.objects.get(id=item_id)
        obj.folder_id = folder_id   # File → folder

    else:
        obj = Folder.objects.get(id=item_id)
        obj.parent_id = folder_id   # Folder → parent

    obj.save()

    return JsonResponse({"success": True})


from .models import Folder

@login_required
def api_all_folders(request):
    team_id = request.GET.get("team")

    folders = Folder.objects.filter(team_id=team_id, is_deleted=False)

    return JsonResponse({
        "folders": [
            {
                "id": f.id,
                "name": f.name,
                "parent": f.parent_id
            }
            for f in folders
        ]
    })