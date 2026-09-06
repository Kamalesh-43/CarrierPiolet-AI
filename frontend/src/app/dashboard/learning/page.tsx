'use client';

import { useState, useEffect } from 'react';
import { learningService, LearningCourse, UserCourse } from '@/services/learning.service';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Search, BookMarked, PlayCircle, Clock, Award } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = ['All', 'Frontend', 'Backend', 'AI', 'Data Science', 'Cloud', 'Cybersecurity', 'DevOps', 'Mobile Development'];

export default function LearningCenterPage() {
  const [courses, setCourses] = useState<LearningCourse[]>([]);
  const [userCourses, setUserCourses] = useState<UserCourse[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('discover');

  useEffect(() => {
    fetchData();
  }, [activeCategory]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const coursesRes = await learningService.getCourses(activeCategory === 'All' ? undefined : activeCategory, searchQuery);
      setCourses(coursesRes?.data || coursesRes || []);
      
      try {
        const progressRes = await learningService.getUserProgress();
        setUserCourses(progressRes?.data || progressRes || []);
      } catch (err) {
        console.warn('Could not load user course progress:', err);
        setUserCourses([]);
      }
    } catch (error) {
      console.error('Failed to load learning resources:', error);
      toast.error('Failed to load learning resources');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleBookmark = async (courseId: string) => {
    try {
      await learningService.toggleBookmark(courseId);
      fetchData();
      toast.success('Bookmark updated');
    } catch (error) {
      toast.error('Failed to update bookmark');
    }
  };

  const handleStartCourse = async (courseId: string, url: string) => {
    try {
      await learningService.updateProgress(courseId, 'IN_PROGRESS', 5);
      window.open(url, '_blank');
      fetchData();
      toast.success('Course started! Progress saved.');
    } catch (error) {
      toast.error('Failed to start course');
    }
  };

  const isBookmarked = (courseId: string) => {
    return userCourses.some(uc => uc.courseId === courseId && uc.isBookmarked);
  };

  const getProgress = (courseId: string) => {
    const uc = userCourses.find(uc => uc.courseId === courseId);
    return uc ? uc.progressPercent : 0;
  };

  // Filter bookmarked and in-progress courses
  const bookmarkedCourses = courses.filter(c => isBookmarked(c.id));
  const myLearningCourses = userCourses.filter(uc => uc.status === 'IN_PROGRESS' || uc.status === 'COMPLETED').map(uc => uc.course);

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex flex-col space-y-2 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Learning Center</h2>
          <p className="text-muted-foreground">
            Discover courses, track progress, and level up your skills.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => fetchData()}>
            Refresh
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="discover" className="rounded-md">Discover</TabsTrigger>
          <TabsTrigger value="mylearning" className="rounded-md">My Learning</TabsTrigger>
          <TabsTrigger value="bookmarks" className="rounded-md">Bookmarks</TabsTrigger>
        </TabsList>

        {activeTab === 'discover' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <form onSubmit={handleSearch} className="relative w-full max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search courses..."
                  className="pl-8 bg-background/50 border-muted-foreground/20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
              
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(category => (
                  <Badge 
                    key={category} 
                    variant={activeCategory === category ? 'default' : 'secondary'}
                    className="cursor-pointer hover:bg-primary/90 transition-colors px-3 py-1"
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </Badge>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <Card key={i} className="animate-pulse bg-muted/20 border-border/50 h-[350px]" />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <div className="text-center py-20 bg-muted/10 rounded-lg border border-dashed">
                <p className="text-muted-foreground">No courses found matching your criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {courses.map(course => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    isBookmarked={isBookmarked(course.id)}
                    progress={getProgress(course.id)}
                    onBookmark={() => handleBookmark(course.id)}
                    onStart={() => handleStartCourse(course.id, course.url)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'mylearning' && (
          <div className="space-y-6">
            {myLearningCourses.length === 0 ? (
              <div className="text-center py-20 bg-muted/10 rounded-lg border border-dashed">
                <p className="text-muted-foreground">You haven't started any courses yet.</p>
                <Button variant="link" onClick={() => setActiveTab('discover')}>Discover courses</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {myLearningCourses.map(course => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    isBookmarked={isBookmarked(course.id)}
                    progress={getProgress(course.id)}
                    onBookmark={() => handleBookmark(course.id)}
                    onStart={() => handleStartCourse(course.id, course.url)}
                    showProgress
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookmarks' && (
          <div className="space-y-6">
            {bookmarkedCourses.length === 0 ? (
              <div className="text-center py-20 bg-muted/10 rounded-lg border border-dashed">
                <p className="text-muted-foreground">You don't have any bookmarked courses.</p>
                <Button variant="link" onClick={() => setActiveTab('discover')}>Discover courses</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {bookmarkedCourses.map(course => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    isBookmarked={true}
                    progress={getProgress(course.id)}
                    onBookmark={() => handleBookmark(course.id)}
                    onStart={() => handleStartCourse(course.id, course.url)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </Tabs>
    </div>
  );
}

function CourseCard({ 
  course, 
  isBookmarked, 
  progress, 
  showProgress = false,
  onBookmark, 
  onStart 
}: { 
  course: LearningCourse; 
  isBookmarked: boolean; 
  progress: number;
  showProgress?: boolean;
  onBookmark: () => void;
  onStart: () => void;
}) {
  return (
    <Card className="group flex flex-col overflow-hidden transition-all hover:shadow-lg hover:border-primary/30 bg-card/50 backdrop-blur-sm">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {course.imageUrl ? (
          <img 
            src={course.imageUrl} 
            alt={course.title} 
            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
            <Award className="h-12 w-12 opacity-50" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Button 
            variant="secondary" 
            size="icon" 
            className={`h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background ${isBookmarked ? 'text-primary' : 'text-muted-foreground'}`}
            onClick={(e) => { e.stopPropagation(); onBookmark(); }}
          >
            <BookMarked className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </Button>
        </div>
        <Badge className="absolute bottom-2 left-2 bg-background/80 text-foreground backdrop-blur-sm hover:bg-background/90 font-medium">
          {course.category}
        </Badge>
      </div>
      
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start gap-2 mb-1">
          <p className="text-xs font-medium text-muted-foreground">{course.provider}</p>
          <div className="flex items-center text-xs text-muted-foreground">
            <Clock className="h-3 w-3 mr-1" />
            {course.durationHours ? `${course.durationHours}h` : 'N/A'}
          </div>
        </div>
        <CardTitle className="line-clamp-2 text-base leading-tight group-hover:text-primary transition-colors">
          {course.title}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-4 pt-0 flex-1">
        <CardDescription className="line-clamp-2 text-xs">
          {course.description}
        </CardDescription>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex flex-col gap-3">
        {showProgress || progress > 0 ? (
          <div className="w-full space-y-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        ) : null}
        
        <Button 
          className="w-full group-hover:bg-primary" 
          variant={progress > 0 ? "outline" : "default"}
          onClick={onStart}
        >
          {progress > 0 ? (
            <>Resume <PlayCircle className="ml-2 h-4 w-4" /></>
          ) : (
            <>Start Course <PlayCircle className="ml-2 h-4 w-4" /></>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
