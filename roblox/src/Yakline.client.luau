-- Yakline. Local scenery and animation. The server scores each tile.
local RS=game:GetService("ReplicatedStorage")
local UIS=game:GetService("UserInputService")
local Light=game:GetService("Lighting")
local route=require(RS:WaitForChild("Route"))
local rules=require(RS:WaitForChild("Rules"))
local ride=RS:WaitForChild("Ride")
local player=game:GetService("Players").LocalPlayer
local cf,v= CFrame.new,Vector3.new
local rgb=Color3.fromHex
local world=Instance.new("Folder")
world.Name="Pass"
world.Parent=workspace
local function block(parent,col,x,y,z,w,h,d,angle,material)
    local p=Instance.new("Part")
    p.Size=v(w,h,d)
    p.CFrame=cf(x,y,z)*CFrame.Angles(0,0,math.rad(angle or 0))
    p.Color=rgb(col)
    p.Material=material or Enum.Material.SmoothPlastic
    p.Anchored=true
    p.CanCollide=false
    p.CanTouch=false
    p.CanQuery=false
    p.TopSurface=Enum.SurfaceType.Smooth
    p.BottomSurface=Enum.SurfaceType.Smooth
    p.Parent=parent
    return p
end
Light.ClockTime=15
Light.Brightness=2
Light.Ambient=rgb("BBA99F")
Light.OutdoorAmbient=rgb("ABBDCA")
Light.FogColor=rgb("C0E4E6")
Light.FogStart=58
Light.FogEnd=195
local wood={"D68D54","F3B875","E19B58","C7814B"}
local colors={"E55242","F3B328","30A989","2282BF","F5F2C9"}
local banners={}
local bells,tiles,patches={},{},{}
local road=Instance.new("Folder")
road.Name="TradeRoute"
road.Parent=world
local function build(home)
    banners={}
    road:ClearAllChildren()
    bells,tiles,patches={},{},{}
    local world=road
local function newTile(i,j,color)
    local p=block(world,color,(j-2)*5,-.3,-8*i,4.88,.6,7.87,0,Enum.Material.Wood)
    table.insert(tiles[i],p)
    return p
end
for i=-2,52 do
    tiles[i]={}
    local reward,kind=rules.reward(route,i,home)
    for j=1,3 do
        local symbol=rules.tile(route,i,j,home)
        local x,z=(j-2)*5,-i*8
        if symbol~="X" then
            local color=wood[(i+j)%4+1]
            if i<14 then color=(i+j)%2==0 and "DCA570" or "D49A62"
            elseif i>=29 then color=i>=42 and "BD9283" or "AC8760" end
            newTile(i,j,color)
        else
            block(world,"FD6844",x,-.12,z+3.83,4.8,.17,.28,0,Enum.Material.Neon)
            block(world,"FD6844",x,-.12,z-3.83,4.8,.17,.28,0,Enum.Material.Neon)
        end
        if reward==j then
            local m=Instance.new("Model")
            m.Name=kind
            m.Parent=world
            if kind=="egg" then
                local egg=block(m,"A478FF",x,2,z,2.1,2.75,2.1)
                egg.Shape=Enum.PartType.Ball
                m.PrimaryPart=egg
                block(m,"82FFEC",x,1.86,z,2.19,.45,2.19,0,Enum.Material.Neon).Shape=Enum.PartType.Ball
                for n=0,4 do
                    local a=n*math.pi*.4
                    block(m,"FFF2BF",x+.87*math.cos(a),2.55,z+.87*math.sin(a),.34,.34,.34).Shape=Enum.PartType.Ball
                end
            else
                local coin=block(m,"FFAC1E",x,2,z,.45,2.1,2.1)
                coin.Shape=Enum.PartType.Cylinder
                m.PrimaryPart=coin
                block(m,"FFEF74",x,2,z,.53,1.59,1.59,0,Enum.Material.Neon).Shape=Enum.PartType.Cylinder
                block(m,"E99C13",x,2,z,.62,.86,.27)
            end
            bells[i]={m,x,z,kind}
        elseif symbol=="B" then
            local bell=Instance.new("Model")
            bell.Parent=world
            local center=block(bell,"FFB315",x,1.9,z,1.45,1.45,1.45)
            bell.PrimaryPart=center
            block(bell,"FFE352",x,1.25,z,2,.38,2,0,Enum.Material.Neon)
            block(bell,"F8930A",x,2.79,z,.53,.55,.53)
            block(bell,"7F4112",x,.88,z,.46,.48,.46)
            bells[i]={bell,x,z}
        end
    end
    for _,s in ipairs({-1,1}) do
        block(world,"5C4138",s*7.9,1.13,-i*8,.23,.23,8)
        if i%2==0 then
            block(world,"754333",s*7.9,.3,-i*8,.47,3.3,.47)
            block(world,"FFE096",s*7.9,1.52,-i*8,.54,.37,.54)
        end
        if i<14 or i>=29 then
            local z=-8*i
            for level=0,2 do
                local h=level*2.4
                block(world,level==1 and "739846" or "91B750",s*(12+level*8),h-5,z,8,10,8,0,Enum.Material.Grass)
            end
            if i>=42 and i%3==0 then
                local x=s*15
                block(world,"FFE3AB",x,3,z,9,7,12)
                block(world,"963C32",x,7,z,11,1.1,14)
                block(world,"523338",x,8,z,8,1,11)
                for n=-1,1 do block(world,"263947",x-s*4.55,4,z+n*3,.2,2,1.6) end
                block(world,"FFAB32",x-s*5.4,3,z,2,.4,9)
            elseif i%2==0 and i~=12 then
                local x=s*(13+i%4)
                block(world,"704537",x,2,z,1,5,1)
                for n=1,3 do
                    block(world,n==3 and "42996A" or "206653",x,2+n*2,z,8-n*1.6,3,8-n*1.6,45)
                end
            end
        end
        if i%4==0 then
            local h=route.heights[(i+2+(s+1)*19)%96+1]
            local x,z=s*(39+h*.46),-i*8-8
            block(world,"53848A",x,-40,z,32,53+h,39,s*14,Enum.Material.Slate)
            block(world,"F4F7F0",x-s*(6.7+h*.12),-14+h*.48,z,32,6,39,s*14,Enum.Material.Snow)
            for n=1,4 do
                block(world,"F8FCF9",s*(20+6*n),-17+n%3,-i*8+n*3,21,8,20).Shape=Enum.PartType.Ball
            end
        end
    end
    if i%8==0 then
        for _,s in ipairs({-1,1}) do
            block(world,"873B28",s*7.92,4.6,-i*8,.7,10.5,.7)
        end
        for k=-6,6 do
            local y=8.1+k*k*.035
            local line=block(world,"6E4841",k*1.24,y,-i*8,1.36,.095,.12,k*3)
            local flag=block(world,colors[(k+i)%5+1],k*1.24,y-.62,-i*8,.98,1.2,.09,k*3)
            table.insert(banners,{line,flag,i})
        end
    end
end
block(world,"35AFBD",0,-45,-192,160,.4,700)
for s=-1,1,2 do
    block(world,"DB4938",s*7.3,5,-387,1.15,11,1.15)
end
block(world,"FBBC36",0,10.7,-387,18,1.45,1.6)
local sx=home and 12 or -12
block(world,"FCEDCA",sx,1,-103,6,2,6)
block(world,"B1392B",sx,2.3,-103,5,.65,5)
block(world,"FFF6DB",sx,4,-103,4,3,4)
for n=1,5 do block(world,"FCB839",sx,5.3+.55*n,-103,4.7-.78*n,.54,4.7-.78*n) end
for n=-1,1 do block(world,"FFCD5F",sx+n,2.8,-100.6,.42,.63,.42,0,Enum.Material.Neon) end
end
build(false)
local yak=Instance.new("Model")
yak.Parent=world
local function fur(...) return block(yak,...) end
local torso=fur("482C2C",0,1.45,0,2.6,1.9,3.2)
yak.PrimaryPart=torso
fur("301C25",0,2.15,-1.37,2.4,2,1.8)
fur("FFE6B5",0,1.7,-2.43,1.7,.9,.56)
fur("F05B34",0,2.52,.26,2.99,.26,2.02)
fur("FFCB47",0,2.68,.26,3.05,.09,1.54)
fur("106F77",0,2.79,.26,2.64,.16,1.21)
fur("FCEACC",0,1.06,1.71,.45,1.18,.37,-12)
for _,s in ipairs({-1,1}) do
    fur("FFF1BE",s*1.54,2.66,-1.56,1.6,.4,.5,s*26)
    fur("FFF1BE",s*2.18,3.36,-1.56,.4,1.15,.48,-s*13)
    fur("C4492E",s*1.34,1.94,.28,.62,1.14,1.67)
    fur("FFCE57",s*1.34,2.07,.28,.67,.2,1.72)
    for _,z in ipairs({-1.04,1.04}) do fur("2C2027",s*.88,.51,z,.65,1.02,.62) end
end
local herd={yak:Clone(),yak:Clone()}
for n,m in ipairs(herd) do
    m.Name="PackYak"..n
    m.Parent=world
    block(m,n==1 and "B78E59" or "EBBA83",0,3.18,.3,2.2,1.1,1.8)
    block(m,"784436",0,3.2,.3,.29,1.2,1.9)
end
fur("177D89",0,3.72,.16,1.65,1.72,1)
fur("D89A68",0,5.25,.08,1.45,1.45,1.35)
fur("8C3036",0,6.02,.08,1.8,.45,1.64)
fur("E89B38",0,6.32,.08,1.36,.22,1.25)
fur("DB4330",0,4.48,.16,1.86,.36,1.25)
for _,s in ipairs({-1,1}) do
    fur("1C3446",s*.9,2.86,.14,.57,1.28,.74)
    fur("116675",s*.95,3.85,-.39,.49,.67,1.46)
    fur("282039",s*.31,5.27,-.615,.16,.18,.1)
end
local shell=block(world,"B38BFF",0,0,0,2,3,2)
shell.Shape=Enum.PartType.Ball
shell.Transparency=1
local pet=nil
local function companion(id)
    if pet then pet:Destroy() pet=nil end
    if id==0 then return end
    pet=Instance.new("Model")
    pet.Name=rules.pets[id]
    pet.Parent=world
    local coat=({"EB663B","C9E5F7","8A6BCE"})[id]
    pet.PrimaryPart=block(pet,coat,0,0,0,1.9,1.55,1.5)
    block(pet,"FFF0D6",0,-.28,.8,1.34,.59,.23)
    block(pet,"35232B",0,-.17,.97,.27,.2,.16)
    for _,s in ipairs({-1,1}) do
        block(pet,id==3 and "FFE5A4" or coat,s*.68,.85,0,.54,.71,.5,s*22)
        block(pet,"21182A",s*.45,.15,.79,.22,.29,.14)
        block(pet,"FFE7AA",s*1.12,-.23,0,.52,.44,.8,s*27)
    end
end
local gui=Instance.new("ScreenGui")
gui.Name="Yakline"
gui.ResetOnSpawn=false
gui.Parent=player:WaitForChild("PlayerGui")
local function label(name,text,x,y,w,h,button)
    local a=Instance.new(button and "TextButton" or "TextLabel")
    a.Name=name
    a.Text=text
    a.Font=Enum.Font.GothamBold
    a.TextColor3=rgb(button and "132E36" or "FFFFFF")
    a.BackgroundColor3=rgb(button and "FFCE4C" or "15333C")
    a.BackgroundTransparency=button and 0 or .08
    a.AnchorPoint=Vector2.new(.5,.5)
    a.Position=UDim2.fromScale(x,y)
    a.Size=UDim2.fromScale(w,h)
    a.TextScaled=true
    a.TextWrapped=true
    a.Parent=gui
    local cc=Instance.new("UICorner")
    cc.CornerRadius=UDim.new(0,13)
    cc.Parent=a
    local sz=Instance.new("UITextSizeConstraint")
    sz.MaxTextSize=button and 25 or 20
    sz.MinTextSize=9
    sz.Parent=a
    local pad=Instance.new("UIPadding")
    pad.PaddingLeft=UDim.new(.035,0)
    pad.PaddingRight=UDim.new(.035,0)
    pad.PaddingTop=UDim.new(.08,0)
    pad.PaddingBottom=UDim.new(.08,0)
    pad.Parent=a
    return a
end
local status=label("Score","",.5,.065,.94,.082)
local tip=label("Journey","",.5,.203,.83,.15)
local start=label("Start","RIDE",.5,.885,.5,.098,true)
local silk=label("Silk","SILK  •  52",.765,.885,.42,.098,true)
local hatch=label("Hatch","",.36,.752,.59,.092,true)
hatch.BackgroundColor3=rgb("85F1D4")
local swap=label("Companion","",.81,.752,.27,.092,true)
swap.BackgroundColor3=rgb("CCADFF")
local left=label("Left","◀",.11,.862,.17,.15,true)
local right=label("Right","▶",.89,.862,.17,.15,true)
local pause=label("Pause","II",.925,.181,.095,.09,true)
local rest=label("Rest","Rest at shrine   R",.5,.82,.42,.089,true)
local notice=label("Feedback","",.5,.33,.48,.065)
local style=label("Style","Ember saddle",.5,.638,.36,.064,true)
local moon=false
local dyes={F05B34="644EEC",FFCB47="64EAD8",["106F77"]="47307C",C4492E="4433B6",FFCE57="6AF0E0"}
local originals={}
for _,piece in ipairs(yak:GetChildren()) do
    local old=piece.Color:ToHex():upper()
    if dyes[old] then originals[piece]=old end
end
style.Activated:Connect(function()
    moon=not moon
    for piece,old in pairs(originals) do piece.Color=rgb(moon and dyes[old] or old) end
    style.Text=moon and "Moon saddle" or "Ember saddle"
end)
local run=rules.new()
local ready=false
local dx,showTo,fallAt,hatched=0,0,0,0
local history={}
local function hud()
    local r=run
    local active=r.state=="run"
    local market=r.state=="market"
    local camp=not active and r.state~="paused"
    local nextPet=rules.pets[r.owned+1]
    local price=rules.prices[r.owned+1] or 0
    status.Text=("%s    •    %02d/48    |    %d bells    |    %d coins    |    %d eggs"):format(r.load,r.row,r.bells,r.coins,r.eggs)
    left.Visible=active
    right.Visible=active
    pause.Visible=active
    rest.Visible=rules.canRest(r)
    tip.Visible=not active
    start.Visible=not active and ready
    silk.Visible=market
    start.Position=UDim2.fromScale(market and .235 or .5,.885)
    start.Size=UDim2.fromScale(market and .42 or .5,.098)
    style.Visible=camp
    hatch.Visible=camp and ready and nextPet~=nil
    swap.Visible=camp and r.pet>0
    swap.Text=(rules.pets[r.pet] or "")..(r.owned>1 and "  ↻" or "  ×2")
    if nextPet then
        hatch.Text="Hatch "..nextPet.."  •  1 egg"..(price>0 and " + "..price.." coins" or "  FREE")
        hatch.BackgroundColor3=r.eggs>=1 and r.coins>=price and rgb("85F1D4") or rgb("A1B8BD")
    end
    if not ready then tip.Text="Loading the caravan…" return end
    if r.state=="ready" then
        tip.Text="YAKLINE   /   KATHMANDU → DHUNCHE\nSteer with A / D or arrows. Bells repair gaps. Pets double trail coins!"
        start.Text="BEGIN RIDE"
    elseif r.state=="lost" then
        tip.Text="Out of bells at row "..r.row.."  •  Loot kept!\nCollect gold bells to cross broken tiles."
        start.Text="RETRY   •   "..r.load
    elseif market then
        tip.Text="DHUNCHE MARKET   /   "..r.bank.." bells banked\nSalt pays 36. Silk pays 52 less 9 per repair. Each spare bell adds 1 coin."
        start.Text="SALT  •  36"
    elseif r.state=="paused" then
        tip.Text=r.rested and r.row<29 and "Rested   •   20% slower through the gorge" or "Caravan paused"
        start.Text="RESUME"
    elseif r.state=="won" then
        tip.Text="HOME   /   Trip "..r.trips.." complete\n"..r.load.." and bells earned "..r.earned.." coins. Your pack is ready."
        start.Text="NEXT JOURNEY"
    end
end
local function send(c)
    if ready then ride:FireServer(c) end
end
local function primary()
    if run.state=="paused" then send("resume")
    elseif run.state=="market" then send("Salt")
    elseif run.state~="run" then send("start") end
end
start.Activated:Connect(primary)
local function bind(button,c) button.Activated:Connect(function() send(c) end) end
bind(left,-1)
bind(right,1)
bind(silk,"Silk")
bind(pause,"pause")
bind(rest,"rest")
bind(swap,"pet")
hatch.Activated:Connect(function()
    if run.eggs<1 or run.coins<(rules.prices[run.owned+1] or 0) then
        notice.Text="Collect more eggs or coins"
        showTo=os.clock()+1.6
    else send("hatch") end
end)
UIS.InputBegan:Connect(function(input,used)
    if used then return end
    local k=input.KeyCode
    if k==Enum.KeyCode.A or k==Enum.KeyCode.Left or k==Enum.KeyCode.DPadLeft then send(-1)
    elseif k==Enum.KeyCode.D or k==Enum.KeyCode.Right or k==Enum.KeyCode.DPadRight then send(1)
    elseif k==Enum.KeyCode.P then send(run.state=="paused" and "resume" or "pause")
    elseif k==Enum.KeyCode.R then send("rest")
    elseif k==Enum.KeyCode.Space or k==Enum.KeyCode.Return then primary() end
end)
ride.OnClientEvent:Connect(function(r)
    ready=true
    if r.serial~=run.serial then
        dx,showTo=0,0
        history={}
        if r.home~=run.home then build(r.home) end
        for _,p in ipairs(patches) do p:Destroy() end
        patches={}
        for _,b in pairs(bells) do b[1].Parent=road end
    end
    if r.pet~=run.pet then
        companion(r.pet)
        hatched=os.clock()
        notice.Text=rules.pets[r.pet].."  •  Double trail coins!"
        showTo=hatched+2
    end
    if r.row~=run.row and r.row>0 then
        if r.state=="lost" then fallAt=os.clock() end
        if bells[r.row] then bells[r.row][1].Parent=nil end
        if r.event=="Gap fixed • -1 bell" then
            table.insert(patches,block(road,"48E2BB",(r.lane-2)*5,-.3,-r.row*8,4.95,.6,8,0,Enum.Material.Neon))
        end
        if r.event~="" then notice.Text=r.event showTo=os.clock()+.63 end
    end
    run=r
    hud()
end)
hud()
task.spawn(function()
    repeat
        ride:FireServer("sync")
        task.wait(1.5)
    until ready
end)
local camera=workspace.CurrentCamera
camera.CameraType=Enum.CameraType.Scriptable
local function follow(at)
    if at<=0 then return 0 end
    for i=2,#history do
        local a,b=history[i-1],history[i]
        if b[1]>=at then
            return a[2]+(b[2]-a[2])*math.clamp((at-a[1])/(b[1]-a[1]),0,1)
        end
    end
    return dx
end
game:GetService("RunService").RenderStepped:Connect(function(dt)
    local t=os.clock()
    local active=run.state=="run"
    notice.Visible=t<showTo
    dx=dx+((run.lane-2)*5-dx)*(1-math.exp(-19*dt))
    local stamp=run.state=="paused" and run.frozen or workspace:GetServerTimeNow()
    local progress=(active or run.state=="paused") and math.clamp((stamp-run.at)/rules.period(run,route),0,1) or 0
    local pos=run.row+progress
    local z=-8*pos
    if #history==0 or pos>history[#history][1]+.012 then table.insert(history,{pos,dx}) end
    while #history>2 and history[2][1]<pos-2 do table.remove(history,1) end
    local drop=run.state=="lost" and math.min(29,25*(t-fallAt)^2) or 0
    local function gait(n)
        return math.abs(math.sin(t*(active and 9 or 2)+n*1.1))*(active and .3 or .08)
    end
    yak:PivotTo(cf(dx,1.45+gait(0)-drop,z)*CFrame.Angles(0,0,.035*math.sin(t*6)))
    for n,m in ipairs(herd) do
        m:PivotTo(cf(follow(pos-.8*n),1.45+gait(n),z+6.4*n)*CFrame.Angles(0,0,.04*math.sin(t*6+n)))
    end
    if pet then
        local pop=math.max(0,1-(t-hatched)/.75)
        shell.Transparency=1-pop*pop
        shell.Size=v(3.3,4.4,3.3)*(1.6-pop*.6)
        shell.CFrame=cf(dx+3.4,4.4+pop*2,z+2)*CFrame.Angles(0,0,.2*math.sin(t*32))
        pet:PivotTo(cf(dx+3.4,4.4+.36*math.sin(t*4)+pop*2,z+2)*CFrame.Angles(0,(run.state=="ready" and math.pi or 0)+pop*6.28,.1*math.sin(t*3)))
    end
    Light.FogEnd=run.rested and run.row>=13 and run.row<29 and 320 or 195
    Light.ClockTime=run.home and 16.5 or 9.5
    camera.FieldOfView=math.clamp(62/math.min(1,camera.ViewportSize.X/camera.ViewportSize.Y),62,92)
    if run.state=="ready" then
        camera.CFrame=CFrame.lookAt(v(8,6,-12),v(0,2.7,1))
    else
        camera.CFrame=CFrame.lookAt(v(dx*.34,16,z+23),v(dx*.2,1.7,z-3))
    end
    for _,banner in ipairs(banners) do
        local behind=pos-banner[3]
        local fade=behind>0 and behind<3.1 and .88 or 0
        if banner[1].Transparency~=fade then
            banner[1].Transparency=fade
            banner[2].Transparency=fade
        end
    end
    for i,b in pairs(bells) do
        if i>run.row and i<run.row+13 then
            b[1]:PivotTo(cf(b[2],2+.23*math.sin(t*3+i),b[3])*CFrame.Angles(0,t*1.8,0))
        end
    end
end)
